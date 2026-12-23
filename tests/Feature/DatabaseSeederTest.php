<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeding_again_leaves_an_existing_admin_untouched(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('is_admin', true)->sole();

        $admin->forceFill(['name' => 'Changed name', 'password' => 'a-password-set-in-the-test'])->save();
        $before = $admin->fresh()->getAttributes();

        $this->seed(DatabaseSeeder::class);

        $this->assertSame($before, $admin->fresh()->getAttributes());
        $this->assertSame(1, User::query()->where('is_admin', true)->count());
    }

    public function test_no_demo_account_is_created_outside_local(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }
}
