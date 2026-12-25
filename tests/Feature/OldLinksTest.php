<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OldLinksTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_every_old_address_goes_straight_to_a_page_that_opens(): void
    {
        foreach (config('old_links') as $old => $new) {
            $this->get(str_replace('*', 'page/9', $old))->assertStatus(301)->assertRedirect($new);
            $this->get($new)->assertOk();
        }
        $this->get('/cod-courier-nepal/?amp=1')->assertRedirect('/services/cash-on-delivery');
    }

    public function test_real_pages_and_unknown_ones_are_left_alone(): void
    {
        $this->get('/contact/')->assertOk();
        $this->get('/services')->assertOk();
        foreach (['/shortcodes/typography', '/author/someone', '/team/x', '/no-such-page'] as $path) {
            $this->get($path)->assertNotFound();
        }
    }
}
