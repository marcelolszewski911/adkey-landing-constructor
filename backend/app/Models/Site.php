<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Validators\TemplateValidator;

class Site extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'description',
        'template_id',
        'data_json',
        'repo_url',
        'seo_id',
        'is_valid',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected function casts(): array
    {
        return [
            'data_json' => 'array',
            'created_at' => 'datetime',
            'is_valid' => 'boolean',
        ];
    }

    /**
     * Get the template that this site uses.
     */
    public function template(): BelongsTo
    {
        return $this->belongsTo(Template::class);
    }

    /**
     * Get the tags associated with this site.
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'site_tag');
    }

    /**
     * Validate the site's template data for all languages
     *
     * @return bool
     */
    public function validateTemplateData(): bool
    {
        if (empty($this->data_json) || !$this->template) {
            return false;
        }

        $validator = new TemplateValidator();
        $isValid = true;

        $templateData = is_string($this->template->config_json) ? json_decode($this->template->config_json, true) : $this->template->config_json;

        $data = is_string($this->data_json) ? json_decode($this->data_json, true) : $this->data_json;

        if (!is_array($data)) {
            return false;
        }

        foreach ($data as $lang => $langData) {
            if ($lang === 'langs') {
                continue;
            }

            $langData['seoId'] = $this->seo_id ?? -1;
            $langData['lang'] = $lang;

            $validation = $validator->validateSiteData($templateData, $langData);

            if (!$validation['valid']) {
                $isValid = false;
                break;
            }
        }


        $this->is_valid = $isValid;
        $this->save();

        return $isValid;
    }

    /**
     * Scope a query to only include valid sites.
     */
    public function scopeValid($query)
    {
        return $query->where('is_valid', true);
    }

    /**
     * Scope a query to only include invalid sites.
     */
    public function scopeInvalid($query)
    {
        return $query->where('is_valid', false);
    }
}
