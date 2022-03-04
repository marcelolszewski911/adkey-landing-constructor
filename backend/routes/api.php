<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\UserController;
use App\Http\Controllers\API\TagController;
use App\Http\Controllers\API\TemplateController;
use App\Http\Controllers\API\SiteController;
use App\Http\Controllers\API\ImageController;
use App\Http\Controllers\API\FontController;

Route::prefix('auth')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])
            ->name('auth.login');
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me'])
            ->name('auth.me');

        Route::post('/logout', [AuthController::class, 'logout'])
            ->name('auth.logout');
    });
});

Route::prefix('users')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::apiResource('/', UserController::class)
            ->names('users')
            ->parameters(['' => 'user']);

        Route::patch('/change-password/{user}', [UserController::class, 'changePassword'])
            ->name('users.change-password');
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('tags', TagController::class);

    Route::apiResource('templates', TemplateController::class)->except(['update']);
    Route::post('/templates/{template}', [TemplateController::class, 'update'])
        ->name('templates.update');
    Route::patch('/templates/{template}/restore', [TemplateController::class, 'restore'])
        ->name('templates.restore');
    Route::get('/templates/{template}/download', [TemplateController::class, 'download'])
        ->name('templates.download');

    Route::apiResource('sites', SiteController::class);
    Route::post('/sites/{site}/duplicate', [SiteController::class, 'duplicate'])
        ->name('sites.duplicate');
    Route::get('/sites/{site}/zip', [SiteController::class, 'generateZip'])
        ->name('sites.generate-zip');
    Route::post('/sites/{site}/deploy', [SiteController::class, 'deploy'])
        ->name('sites.deploy');

    Route::apiResource('images', ImageController::class)->except(['update']);
    Route::post('/images/{image}', [ImageController::class, 'update'])
        ->name('images.update');

    Route::apiResource('fonts', FontController::class)->except(['update']);
    Route::post('/fonts/{font}', [FontController::class, 'update'])
        ->name('fonts.update');
});

Route::get('/images/download/{image}', [ImageController::class, 'downloadImage'])
    ->name('images.download');

Route::get('/fonts/download/{font}', [FontController::class, 'downloadFont'])
    ->name('fonts.download');
