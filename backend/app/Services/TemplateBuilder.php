<?php

namespace App\Services;

use Mustache_Logger;
use Mustache_Engine;
use Mustache_Loader_StringLoader;
use Mustache_Loader_FilesystemLoader;
use Mustache_Exception_SyntaxException;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\MessageBag;
use App\Models\Font;
use App\Models\Image;
use App\Models\Site;
use Illuminate\Support\Facades\Storage;

class TemplateBuilder
{
    /**
     * @return array{errors: MessageBag, output: array<string, string>}
     */
    public function buildTemplateFiles(string $dir, array $context): array
    {
        $errors = new MessageBag;
        $output = [];

        $logger = new CollectingLogger;
        $engine = new Mustache_Engine([
            'loader'          => new Mustache_Loader_StringLoader(),
            'partials_loader' => new Mustache_Loader_FilesystemLoader($dir),
            'logger'          => $logger,
            'escape' => function ($value) {
                if (is_scalar($value)) {
                    return htmlspecialchars((string) $value, ENT_COMPAT, 'UTF-8');
                }

                if (is_array($value)) {
                    return '';
                }

                return (string) $value;
            },
        ]);

        $files = collect(File::allFiles($dir))->filter(function ($f) use ($context) {
            $ext = $f->getExtension();
            $filename = $f->getFilename();

            if (isset($context['additionalBuildFiles']) && is_array($context['additionalBuildFiles'])) {
                if (in_array($filename, $context['additionalBuildFiles'])) {
                    return true;
                }
            }

            return in_array($ext, ['mustache', 'html', 'css', 'js', 'json']);
        });

        $assetsDir = $dir . '/_assets';
        if (!File::exists($assetsDir)) {
            File::makeDirectory($assetsDir, 0755, true);
        }

        $context['__slugify'] = function ($str, $render) {
            $str = $render($str);

            $str = preg_replace('/[^A-Za-z0-9 ]/', '', $str);
            $str = str_replace(' ', '_', $str);

            return strtolower($str);
        };

        foreach ($files as $file) {
            $filename = $file->getFilename();
            $src = File::get($file->getPathname());

            $logger->clear();

            try {
                $processedContext = $this->processAssets($context, $assetsDir);

                $renderedContent = $engine->render($src, $processedContext);
                $output[$filename] = $renderedContent;
            } catch (Mustache_Exception_SyntaxException $ex) {
                $errors->add(
                    $file->getFilename(),
                    "Mustache syntax error: " . $ex->getMessage()
                );
            }

            foreach ($logger->messages as $msg) {
                $errors->add($file->getFilename(), $msg);
            }
        }

        return [
            'errors' => $errors,
            'output' => $output,
        ];
    }

    /**
     * Process assets in the context and copy them to the assets directory
     */
    private function processAssets(array $context, string $assetsDir): array
    {
        return $this->processAssetsRecursively($context, $assetsDir);
    }

    /**
     * Process assets recursively in the context
     */
    private function processAssetsRecursively($data, string $assetsDir)
    {

        if (is_array($data)) {
            foreach ($data as $key => $value) {
                $data[$key] = $this->processAssetsRecursively($value, $assetsDir);
            }
            return $data;
        }

        if (is_string($data)) {
            // Check for font URL
            if (preg_match('/\/fonts\/download\/(\d+)$/', $data, $matches)) {
                $fontId = (int)$matches[1];

                return $this->processFontAsset($fontId, $assetsDir) ?? $data;
            }

            // Check for image URL
            if (preg_match('/\/images\/download\/(\d+)$/', $data, $matches)) {
                $imageId = (int)$matches[1];

                return $this->processImageAsset($imageId, $assetsDir) ?? $data;
            }
        }

        return $data;
    }

    /**
     * Process a font asset and copy it to the assets directory
     */
    private function processFontAsset(int $fontId, string $assetsDir): ?string
    {
        $font = Font::find($fontId);

        if ($font) {
            $fontPath = Storage::disk('public')->path($font->path);
            $fontName = basename($font->path);
            $targetPath = $assetsDir . '/fonts/' . $fontName;

            // Create fonts directory if it doesn't exist
            if (!File::exists($assetsDir . '/fonts')) {
                File::makeDirectory($assetsDir . '/fonts', 0755, true);
            }

            // Copy font file to assets directory
            if (File::exists($fontPath)) {
                File::copy($fontPath, $targetPath);
                return '_assets/fonts/' . $fontName;
            }
        }

        return null;
    }

    /**
     * Process an image asset and copy it to the assets directory
     */
    private function processImageAsset(int $imageId, string $assetsDir): ?string
    {
        $image = Image::find($imageId);

        if ($image) {
            $imagePath = Storage::disk('public')->path($image->path);
            $imageName = basename($image->path);
            $targetPath = $assetsDir . '/images/' . $imageName;

            // Create images directory if it doesn't exist
            if (!File::exists($assetsDir . '/images')) {
                File::makeDirectory($assetsDir . '/images', 0755, true);
            }

            // Copy image file to assets directory
            if (File::exists($imagePath)) {
                File::copy($imagePath, $targetPath);
                return '_assets/images/' . $imageName;
            }
        }

        return null;
    }

    /**
     * Build template files for multiple languages
     *
     * @param string $dir Template directory
     * @param array $contexts Array of language contexts [lang => data]
     * @return array{errors: MessageBag, output: array<string, array<string, string>>}
     */
    public function buildMultiLanguage(string $dir, array $contexts, Site $site): array
    {
        $errors = new MessageBag;
        $output = [];
        $languages = array_keys($contexts);
        $langs = $contexts['langs'] ?? [];

        foreach ($languages as $lang) {
            if ($lang === 'langs') {
                continue;
            }

            $currentLang = current(array_filter($langs, function ($l) use ($lang) {
                return $l['code'] === $lang;
            }));

            $buildContext = $contexts[$lang];
            $buildContext['lang'] = [
                'current' => $currentLang,
                'list' => array_map(function ($l) use ($currentLang) {
                    return [
                        'code' => $l['code'],
                        'name' => $l['name'],
                        'isDefault' => $l['isDefault'],
                        'isCurrent' => ($l['code'] === $currentLang['code']),
                    ];
                }, $langs),
                'isMultiLang' => count($langs) > 1,
            ];

            $buildContext['seoId'] = $site->seo_id;

            $result = $this->buildTemplateFiles($dir, $buildContext);

            if ($result['errors']->isNotEmpty()) {
                foreach ($result['errors']->getMessages() as $file => $messages) {
                    $errors->add("{$lang}:{$file}", $messages);
                }
                continue;
            }

            $output[$lang] = $result['output'];
        }

        return [
            'errors' => $errors,
            'output' => $output,
        ];
    }
}

class CollectingLogger implements Mustache_Logger
{
    public $messages = [];

    private function writeLog($message)
    {
        $this->messages[] = $message;
    }

    public function emergency($message, array $context = array())
    {
        $this->writeLog($message);
    }

    public function alert($message, array $context = array())
    {
        $this->writeLog($message);
    }

    public function critical($message, array $context = array())
    {
        $this->writeLog($message);
    }

    public function error($message, array $context = array())
    {
        $this->writeLog($message);
    }

    public function warning($message, array $context = array())
    { /* ignore */
    }

    public function info($message, array $context = array())
    { /* ignore */
    }

    public function notice($message, array $context = array())
    { /* ignore */
    }

    public function debug($message, array $context = array())
    { /* ignore */
    }

    public function log($level, $message, array $context = array())
    { /* ignore */
    }

    public function clear()
    {
        $this->messages = [];
    }
}
