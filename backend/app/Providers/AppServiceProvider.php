<?php

namespace App\Providers;

use App\Services\GitHubService;
use App\Services\SeoService;
use App\Services\FileService;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\Mime\MimeTypes;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(GitHubService::class, function ($app) {
            return new GitHubService();
        });

        $this->app->singleton(SeoService::class, function ($app) {
            return new SeoService();
        });

        $this->app->singleton(FileService::class, function ($app) {
            return new FileService();
        });
    }
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {

    }

    /**
     * Add custom MIME type mappings for font files
     */
    protected function addCustomMimeTypes(): void
    {

    }
}
