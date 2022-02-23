<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\File\File;
use App\Constants\Disks;
use Illuminate\Support\Facades\Log;

class FileService
{
    private $tempDir;

    public function __construct()
    {
        $this->tempDir = sys_get_temp_dir();
    }

    /**
     * Store a file in temporary storage
     *
     * @param UploadedFile|File $file
     * @param string|null $customName
     * @return string|bool Path to the temporary file or false on failure
     */
    private function storeTemp(UploadedFile|File|string $file, ?string $customName = null): string | false
    {
        $filename = $customName ?? Str::uuid()->toString();

        if (is_string($file)) {
            if (!$customName) {
                return false;
            }

            $extPos = strrpos($customName, '.');

            if ($extPos === false) {
                return false;
            }

            $extension = substr($customName, $extPos + 1);
            $filename = substr($customName, 0, $extPos);

            $fullPath = $this->tempDir . '/' . $filename . (empty($extension) ? '' : '.' . $extension);

            if (file_put_contents($fullPath, $file) === false) {
                return false;
            }

            return $fullPath;
        }

        $extension = $file->getClientOriginalExtension();
        $fullPath = $this->tempDir . '/' . $filename . '.' . $extension;

        if ($file instanceof UploadedFile) {
            $file->move($this->tempDir, $filename . '.' . $extension);
        } else {
            copy($file->getPathname(), $fullPath);
        }

        return $fullPath;
    }

    /**
     * Generate a storage path with date-based directory structure
     *
     * @param string $baseDirectory Base directory (e.g., 'images', 'documents')
     * @param string $filename Filename to store
     * @return string Full storage path
     */
    public function generateStoragePath(string $baseDirectory, string $filename): string
    {
        $datePath = date('Y/m/d');
        $filename = time() . '_' . $filename;
        return "{$baseDirectory}/{$datePath}/{$filename}";
    }

    /**
     * Move a file from temporary storage to private storage
     *
     * @param string $tempPath
     * @param string $destinationPath
     * @param string $disk
     * @return string The new path in private storage
     */
    public function moveToPersistent(string $tempPath, string $destinationPath, string $disk): string
    {
        $content = file_get_contents($tempPath);
        Storage::disk($disk)->put($destinationPath, $content);
        unlink($tempPath);

        return $destinationPath;
    }

    /**
     * Store a file directly to storage
     *
     * @param UploadedFile|File $file
     * @param string $destinationPath
     * @param string $disk
     * @return string|bool The path in storage or false on failure
     */
    public function store(UploadedFile|File|string $file, string $destinationPath, string $disk): string | bool
    {
        if ($disk === Disks::TEMP->value) {
            $customName = basename($destinationPath);

            return $this->storeTemp($file, $customName);
        }

        if ($file instanceof UploadedFile) {
            return Storage::disk($disk)->putFileAs(
                dirname($destinationPath),
                $file,
                basename($destinationPath)
            );
        } elseif ($file instanceof File) {
            $content = file_get_contents($file->getPathname());

            if ($content === false) {
                return false;
            }

            if (Storage::disk($disk)->put($destinationPath, $content)) {
                return $destinationPath;
            }

            return false;
        } elseif (is_string($file)) {
            if (Storage::disk($disk)->put($destinationPath, $file)) {
                return $destinationPath;
            }

            return false;
        }

        return false;
    }

    /**
     * Get the full path to a file in storage
     *
     * @param string $path
     * @param string $disk
     * @return string
     */
    public function getFullPath(string $path, string $disk): string
    {
        return Storage::disk($disk)->path($path);
    }

    /**
     * Get the MIME type of a file in storage
     *
     * @param string $path
     * @param string $disk
     * @return string|null
     */
    public function getMimeType(string $path, string $disk): ?string
    {
        return Storage::disk($disk)->mimeType($path);
    }

    /**
     * Get the filename of a file in storage
     *
     * @param string $path
     * @param string $disk
     * @return string|null
     */
    public function getFilename(string $path): ?string
    {
        return basename($path);
    }

    /**
     * Create a directory in storage
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function makeDirectory(string $path, string $disk): bool
    {
        return Storage::disk($disk)->makeDirectory($path);
    }

    /* Deelete a directory recursively from storage
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function deleteDirectory(string $path, string $disk): bool
    {
        return Storage::disk($disk)->deleteDirectory($path);
    }

    /**
     * Delete a file from storage
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function delete(string $path, string $disk): bool
    {
        return Storage::disk($disk)->delete($path);
    }

    /**
     * Check if a file exists in storage
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function exists(string $path, string $disk): bool
    {
        return Storage::disk($disk)->exists($path);
    }

    /**
     * Get file contents from storage
     *
     * @param string $path
     * @param string $disk
     * @return string|null
     */
    public function get(string $path, string $disk): ?string
    {
        return Storage::disk($disk)->get($path);
    }

    /**
     * Get the full directory path for a storage path
     *
     * @param string $path
     * @param string $disk
     * @return string
     */
    public function getDirectoryPath(string $path, string $disk): string
    {
        return Storage::disk($disk)->path($path);
    }

    /**
     * Create a temporary file and return its path
     *
     * @param string $prefix
     * @param string $suffix
     * @return string
     */
    public function createTempFile(string $prefix = 'tmp', string $suffix = ''): string
    {
        return tempnam($this->tempDir, $prefix) . $suffix;
    }

    /**
     * Create a temporary directory and return its path
     *
     * @param string $prefix
     * @return string|false
     */
    public function createTempDirectory(string $prefix = 'tmp'): string|false
    {
        $filename = tempnam($this->tempDir, $prefix);

        if (!file_exists($filename)) {
            return false;
        }

        unlink($filename);

        mkdir($filename);

        if (!is_dir($filename)) {
            return false;
        }

        return $filename;
    }

    /**
     * Delete a temporary file
     *
     * @param string $path
     * @return bool
     */
    public function deleteTempFile(string $path): bool
    {
        return @unlink($path);
    }
}

