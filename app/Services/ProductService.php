<?php

namespace App\Services;

class ProductService
{
    private ?array $data = null;

    private string $jsonPath;

    private const MEDICATION_LABELS = [
        'injection' => 'Injectable',
        'tablets' => 'Tablets',
    ];

    public function __construct(string $jsonPath)
    {
        $this->jsonPath = $jsonPath;

        if (! file_exists($jsonPath)) {
            throw new \RuntimeException("Product data file not found: {$jsonPath}");
        }

        $contents = file_get_contents($jsonPath);
        $decoded = json_decode($contents, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \RuntimeException('Invalid JSON in product data file');
        }

        $this->data = $decoded;
    }

    public function all(): array
    {
        return $this->data;
    }

    public function byMedicationType(string $type): array
    {
        return array_values(array_filter(
            $this->data['products'],
            fn (array $product) => $product['medication_type'] === $type
        ));
    }

    public function medicationTypeLabel(string $type): string
    {
        if (! isset(self::MEDICATION_LABELS[$type])) {
            throw new \RuntimeException("Unknown medication type: {$type}");
        }

        return self::MEDICATION_LABELS[$type];
    }

    public function findProduct(string $productId): ?array
    {
        foreach ($this->data['products'] as $product) {
            if ($product['productId'] === $productId) {
                return $product;
            }
        }

        return null;
    }

    public function findPlan(string $productId, string $planId): ?array
    {
        $product = $this->findProduct($productId);

        if ($product === null) {
            return null;
        }

        foreach ($product['plans'] as $plan) {
            if ($plan['planId'] === $planId) {
                return $plan;
            }
        }

        return null;
    }
}
