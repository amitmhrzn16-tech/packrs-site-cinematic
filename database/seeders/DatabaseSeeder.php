<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * This runs on every deploy, so it only ever creates accounts that are
     * missing. An existing account, its password included, is left untouched.
     */
    public function run(): void
    {
        if (app()->environment('local')) {
            User::query()->firstOrCreate([
                'email' => 'test@example.com',
            ], [
                'name' => 'Test User',
                'password' => Str::random(40),
            ]);
        }

        // A new admin gets a random password nobody knows. Set the first one
        // through "Forgot password" on the admin sign-in page.
        $admin = User::query()->firstOrNew(['email' => 'amitmhrzn16@gmail.com']);
        if (! $admin->exists) {
            $admin->forceFill([
                'name' => 'Amit Maharjan',
                'password' => Str::random(40),
                'is_admin' => true,
                'email_verified_at' => now(),
            ])->save();
        }
    }
}
