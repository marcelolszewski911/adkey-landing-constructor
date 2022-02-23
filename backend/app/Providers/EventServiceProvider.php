<?php

namespace App\Providers;

use App\Events\TemplateChanged;
use App\Listeners\TemplateChangedListener;
use Illuminate\Support\ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        TemplateChanged::class => [
            TemplateChangedListener::class,
        ],
    ];

    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
