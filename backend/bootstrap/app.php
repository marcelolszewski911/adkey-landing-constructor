<?php

use Dedoc\Scramble\Configuration\OperationTransformers;
use Dedoc\Scramble\Contracts\OperationTransformer;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Dedoc\Scramble\Support\Generator\Operation;
use Dedoc\Scramble\Support\Generator\Response;
use Dedoc\Scramble\Support\Generator\Schema;
use Dedoc\Scramble\Support\Generator\SecurityScheme;
use Dedoc\Scramble\Support\Generator\Types\StringType;
use Dedoc\Scramble\Support\RouteInfo;

if (!class_exists('TemplateZipOperationTransformer')) {
class TemplateZipOperationTransformer implements OperationTransformer
{
    public function handle(Operation $operation, RouteInfo $routeInfo)
    {
        if ($routeInfo->route->uri() === 'api/templates/{template}/download' && in_array('GET', $routeInfo->route->methods())) {
            $operation->responses = collect($operation->responses)
                ->reject(fn($response, $status) => $status == 200)
                ->toArray();

            $type = new StringType();
            $type->format('binary');

            $operation->addResponse(
                Response::make(200)
                    ->description('Successful download of the template file.')
                    ->setContent(
                        'application/zip',
                        Schema::fromType($type)
                    )
            );
        }
    }
}
}
if (!class_exists('TemplateZipOperationTransformer')) {
class SiteZipOperationTransformer implements OperationTransformer
{
    public function handle(Operation $operation, RouteInfo $routeInfo)
    {
        if ($routeInfo->route->uri() === 'api/sites/{site}/zip' && in_array('GET', $routeInfo->route->methods())) {
            $operation->responses = collect($operation->responses)
                ->reject(fn($response, $status) => $status == 200)
                ->toArray();

            $type = new StringType();
            $type->format('binary');

            $operation->addResponse(
                Response::make(200)
                    ->description('Successful download of the site file.')
                    ->setContent(
                        'application/zip',
                        Schema::fromType($type)
                    )
            );
        }
    }
}
}
if (!class_exists('ImageDownloadOperationTransformer')) {
class ImageDownloadOperationTransformer implements OperationTransformer
{
    public function handle(Operation $operation, RouteInfo $routeInfo)
    {
        if ($routeInfo->route->uri() === 'api/images/download/{image}' && in_array('GET', $routeInfo->route->methods())) {
            $operation->responses = collect($operation->responses)
                ->reject(fn($response, $status) => $status == 200)
                ->toArray();

            $type = new StringType();
            $type->format('binary');

            $operation->addResponse(
                Response::make(200)
                    ->description('Successful download of the image file.')
                    ->setContent(
                        'image/webp',
                        Schema::fromType($type)
                    )
            );
        }
    }
}
}
if (!class_exists('FontDownloadOperationTransformer')) {
class FontDownloadOperationTransformer implements OperationTransformer
{
    public function handle(Operation $operation, RouteInfo $routeInfo)
    {
        if ($routeInfo->route->uri() === 'api/fonts/download/{font}' && in_array('GET', $routeInfo->route->methods())) {
            $operation->responses = collect($operation->responses)
                ->reject(fn($response, $status) => $status == 200)
                ->toArray();

            $type = new StringType();
            $type->format('binary');

            $operation->addResponse(
                Response::make(200)
                    ->description('Successful download of the font file.')
                    ->setContent(
                        'application/font',
                        Schema::fromType($type)
                    )
            );
        }
    }
}}

return Application::configure(basePath: dirname(__DIR__))
    ->booting(function () {
        Scramble::configure()
            ->withDocumentTransformers(function (OpenApi $openApi) {
                $openApi->secure(
                    SecurityScheme::http('bearer')
                );
            })
            ->withOperationTransformers(function (OperationTransformers $operationTransformers) {
                $operationTransformers->append(TemplateZipOperationTransformer::class);
                $operationTransformers->append(SiteZipOperationTransformer::class);
                $operationTransformers->append(ImageDownloadOperationTransformer::class);
                $operationTransformers->append(FontDownloadOperationTransformer::class);
            })
        ;
    })
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        //
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
