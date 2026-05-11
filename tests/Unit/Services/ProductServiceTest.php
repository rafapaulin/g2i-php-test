<?php

namespace Tests\Unit\Services;

use App\Services\ProductService;
use Tests\TestCase as BaseTestCase;

class ProductServiceTest extends BaseTestCase
{
    private string $validJsonPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->validJsonPath = resource_path('data/products.json');
    }

    public function test_all_returns_full_products_array(): void
    {
        $service = new ProductService($this->validJsonPath);
        $products = $service->all();

        $this->assertIsArray($products);
        $this->assertArrayHasKey('products', $products);
        $this->assertCount(4, $products['products']);
    }

    public function test_all_caches_result_on_second_call(): void
    {
        $service = new ProductService($this->validJsonPath);
        $first = $service->all();
        $second = $service->all();

        $this->assertSame($first, $second);
    }

    public function test_by_medication_type_returns_filtered_products(): void
    {
        $service = new ProductService($this->validJsonPath);
        $injections = $service->byMedicationType('injection');

        $this->assertIsArray($injections);
        $this->assertCount(2, $injections);
        foreach ($injections as $product) {
            $this->assertEquals('injection', $product['medication_type']);
        }
    }

    public function test_by_medication_type_returns_empty_for_unknown_type(): void
    {
        $service = new ProductService($this->validJsonPath);
        $result = $service->byMedicationType('nonexistent');

        $this->assertIsArray($result);
        $this->assertEmpty($result);
    }

    public function test_medication_type_label_maps_injection_to_injectable(): void
    {
        $service = new ProductService($this->validJsonPath);
        $label = $service->medicationTypeLabel('injection');

        $this->assertEquals('Injectable', $label);
    }

    public function test_medication_type_label_maps_tablets_to_tablets(): void
    {
        $service = new ProductService($this->validJsonPath);
        $label = $service->medicationTypeLabel('tablets');

        $this->assertEquals('Tablets', $label);
    }

    public function test_medication_type_label_throws_for_unknown_type(): void
    {
        $service = new ProductService($this->validJsonPath);

        $this->expectException(\RuntimeException::class);
        $service->medicationTypeLabel('unknown');
    }

    public function test_find_product_returns_product_by_id(): void
    {
        $service = new ProductService($this->validJsonPath);
        $product = $service->findProduct('p_1');

        $this->assertIsArray($product);
        $this->assertEquals('p_1', $product['productId']);
        $this->assertEquals('Tirzepatide Injection', $product['productTitle']);
    }

    public function test_find_product_returns_null_for_missing_id(): void
    {
        $service = new ProductService($this->validJsonPath);
        $product = $service->findProduct('nonexistent');

        $this->assertNull($product);
    }

    public function test_find_plan_returns_plan_within_product(): void
    {
        $service = new ProductService($this->validJsonPath);
        $plan = $service->findPlan('p_1', 'plan_tirz_inj_m2m');

        $this->assertIsArray($plan);
        $this->assertEquals('plan_tirz_inj_m2m', $plan['planId']);
        $this->assertEquals('price_1TVj1mE2e1h05cl1wuTx2uEc', $plan['priceId']);
    }

    public function test_find_plan_returns_null_for_missing_plan(): void
    {
        $service = new ProductService($this->validJsonPath);
        $plan = $service->findPlan('p_1', 'nonexistent_plan');

        $this->assertNull($plan);
    }

    public function test_constructor_throws_on_missing_json_file(): void
    {
        $this->expectException(\RuntimeException::class);
        new ProductService('/nonexistent/path/products.json');
    }

    public function test_constructor_throws_on_invalid_json(): void
    {
        $tmpFile = tempnam(sys_get_temp_dir(), 'ps_test_');
        file_put_contents($tmpFile, '{invalid json content');

        try {
            $this->expectException(\RuntimeException::class);
            new ProductService($tmpFile);
        } finally {
            unlink($tmpFile);
        }
    }
}
