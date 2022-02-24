<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class SeoService
{
    /**
     * SEO API base URL
     */
    protected string $apiUrl;

    /**
     * SEO API credentials
     */
    protected string $email;
    protected string $password;

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->apiUrl = config('services.seo.url');
        $this->email = config('services.seo.email');
        $this->password = config('services.seo.password');

        if (empty($this->apiUrl) || empty($this->email) || empty($this->password)) {
            throw new \Exception('SEO API configuration incomplete. Check your .env file.');
        }
    }

    /**
     * Get access token for SEO API
     *
     * @return string Access token
     */
    protected function getAccessToken(): string
    {
        $cacheKey = 'seo_api_token';

        if (Cache::has($cacheKey)) {
            return Cache::get($cacheKey);
        }

        try {
            $response = Http::timeout(30)->post("{$this->apiUrl}/login", [
                'email' => $this->email,
                'password' => $this->password,
            ]);

            Log::info('SEO API authentication response', [
                'response' => $response->json(),
                'url' => "{$this->apiUrl}/login",
                'email' => $this->email,
                'status' => $response->status()
            ]);

            $data = $response->json();

            if (!$data || !isset($data['access_token'])) {
                Log::error('SEO API authentication failed - invalid response', [
                    'response' => $data,
                    'url' => "{$this->apiUrl}/login"
                ]);
                throw new \Exception('SEO API authentication failed: Invalid response format');
            }

            $token = $data['access_token'];

            Cache::put($cacheKey, $token, now()->addSeconds(86000)); // 23 hours and 53 minutes

            Log::info('SEO API authentication successful');

            return $token;

        } catch (\Exception $e) {
            Log::error('SEO API authentication error', [
                'error' => $e->getMessage(),
                'url' => "{$this->apiUrl}/login",
                'email' => $this->email
            ]);
            throw new \Exception('Failed to authenticate with SEO panel: ' . $e->getMessage());
        }
    }

    /**
     * Register a site with the SEO panel
     *
     * @param array $siteData Site data
     * @param string $type Site type (Gambling or Betting)
     * @return string SEO site ID
     */
    public function registerSite(array $siteData, string $type = 'Gambling'): string
    {
        try {
            $token = $this->getAccessToken();

            $payload = [
                'name' => $siteData['site_name'] ?? '',
                'link' => $siteData['repository_url'] ?? '',
                'type' => $type,
                'status' => 'New',
                'languages' => $siteData['languages'] ?? ['en'],
            ];

            Log::info('Registering site with SEO panel', [
                'payload' => $payload
            ]);

            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => "Bearer {$token}",
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json'
                ])
                ->post("{$this->apiUrl}/add-website", $payload);

            $data = $response->json();

            if (!$data) {
                throw new \Exception('SEO API returned empty response');
            }

            Log::info('SEO API response received', [
                'response' => $data
            ]);

            if (isset($data['success']) && $data['success'] === true && isset($data['id'])) {
                $seoId = (string) $data['id'];
                Log::info('SEO site registration successful', [
                    'seo_id' => $seoId,
                    'site_name' => $payload['name']
                ]);
                return $seoId;
            } else if (isset($data['id'])) {
                $seoId = (string) $data['id'];
                Log::info('SEO site registration completed (fallback)', [
                    'seo_id' => $seoId,
                    'site_name' => $payload['name']
                ]);
                return $seoId;
            } else {
                Log::error('SEO API registration failed - unexpected response format', [
                    'response' => $data,
                    'payload' => $payload
                ]);

                $errorMessage = isset($data['message']) ? $data['message'] : 'Unknown error - no ID in response';
                throw new \Exception('SEO registration failed: ' . $errorMessage);
            }

        } catch (\Exception $e) {
            Log::error('SEO API site registration error', [
                'error' => $e->getMessage(),
                'site_data' => $siteData,
                'type' => $type
            ]);
            throw new \Exception('Failed to register site with SEO panel: ' . $e->getMessage());
        }
    }

    /**
     * Get site data from the SEO panel
     *
     * @param string $siteId SEO site ID
     * @return array Site data
     */
    public function getSite(string $siteId): array
    {
        try {
            $token = $this->getAccessToken();

            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => "Bearer {$token}",
                    'Accept' => 'application/json'
                ])
                ->get("{$this->apiUrl}/website/{$siteId}");

            $data = $response->json();

            if (!$data) {
                throw new \Exception('SEO API returned empty response');
            }

            Log::info('SEO site data retrieved', [
                'site_id' => $siteId,
                'response' => $data
            ]);

            return $data;

        } catch (\Exception $e) {
            Log::error('SEO API get site error', [
                'site_id' => $siteId,
                'error' => $e->getMessage()
            ]);
            throw new \Exception('Failed to get site from SEO panel: ' . $e->getMessage());
        }
    }

    /**
     * Update a site in the SEO panel
     *
     * @param string $siteId SEO site ID
     * @param array $siteData Updated site data
     * @param string $type Site type (Gambling or Betting)
     * @return bool Success status
     */
    public function updateSite(string $siteId, array $siteData, string $type = 'Gambling'): bool
    {
        try {
            $token = $this->getAccessToken();

            $payload = [
                'name' => $siteData['site_name'] ?? '',
                'link' => $siteData['repository_url'] ?? '',
                'type' => $type,
                'status' => 'New',
                'languages' => $siteData['languages'] ?? ['en'],
            ];

            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => "Bearer {$token}",
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json'
                ])
                ->put("{$this->apiUrl}/website/{$siteId}", $payload);

            $data = $response->json();

            if (isset($data['success']) && $data['success'] === true) {
                Log::info('SEO site update successful', [
                    'site_id' => $siteId
                ]);
                return true;
            } else {
                Log::error('SEO site update failed', [
                    'site_id' => $siteId,
                    'response' => $data
                ]);
                return false;
            }

        } catch (\Exception $e) {
            Log::error('SEO API update site error', [
                'site_id' => $siteId,
                'error' => $e->getMessage()
            ]);
            throw new \Exception('Failed to update site in SEO panel: ' . $e->getMessage());
        }
    }

    /**
     * Test SEO API connection
     *
     * @return bool Success status
     */
    public function testConnection(): bool
    {
        try {
            $token = $this->getAccessToken();
            return !empty($token);
        } catch (\Exception $e) {
            Log::error('SEO API connection test failed', [
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }
}
