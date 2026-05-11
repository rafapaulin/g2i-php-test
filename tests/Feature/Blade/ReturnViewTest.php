<?php

namespace Tests\Feature\Blade;

use Tests\TestCase;

class ReturnViewTest extends TestCase
{
    public function test_return_view_renders_session_id_data_attribute(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');

        $response->assertOk();
        $response->assertSee('data-session-id', false);
        $response->assertSee('cs_test_123', false);
    }

    public function test_return_view_contains_status_fetch_script(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');

        $response->assertOk();
        $response->assertSee('session-status', false);
    }

    public function test_return_view_has_no_code_comments(): void
    {
        $response = $this->get('/return?session_id=cs_test_123');
        $content = $response->getContent();

        $htmlComments = preg_match('/<!--(?!<!|\[if)[\s\S]*?-->/', $content);
        $this->assertEquals(0, $htmlComments, 'Blade view should not contain HTML comments');
    }

    public function test_return_view_renders_paid_status(): void
    {
        $view = view('return', ['session_id' => 'cs_test_123']);
        $content = $view->render();

        $this->assertStringContainsString('paid', $content);
    }

    public function test_return_view_renders_expired_status(): void
    {
        $view = view('return', ['session_id' => 'cs_test_123']);
        $content = $view->render();

        $this->assertStringContainsString('expired', $content);
    }

    public function test_return_view_renders_pending_status(): void
    {
        $view = view('return', ['session_id' => 'cs_test_123']);
        $content = $view->render();

        $this->assertStringContainsString('pending', $content);
    }
}
