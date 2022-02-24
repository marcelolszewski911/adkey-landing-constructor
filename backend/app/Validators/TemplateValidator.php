<?php

namespace App\Validators;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\MessageBag;
use Illuminate\Validation\Rule;
use ZipArchive;
use Illuminate\Contracts\Validation\Validator as ValidatorContract;
use App\Services\TemplateBuilder;
use App\Services\FileService;

class TemplateValidator
{
    private array $required = ['index.html', 'template.json'];

    private array $required_section_keys = ['id', 'name', 'fields'];

    private array $valid_section_keys;

    private TemplateBuilder $templateBuilder;

    public function __construct()
    {
        $this->templateBuilder = new TemplateBuilder();
        $this->valid_section_keys = array_merge($this->required_section_keys, ['description']);
    }

    public function validateTemplateZip(UploadedFile $zipFile)
    {
        $result = ['valid' => true, 'errors' => []];

        $zip = new ZipArchive();

        if ($zip->open($zipFile->path()) !== true) {
            $result = [
                'valid'  => false,
                'errors' => ['Failed to open the zip file.'],
            ];

            return $result;
        }

        $fileService = new FileService;

        $path = $fileService->createTempDirectory('template/validate' . time());

        $zip->extractTo($path);
        $zip->close();

        foreach ($this->required as $f) {
            if (!file_exists("{$path}/{$f}")) {
                $result['valid'] = false;
                $result['errors'][] = "Required file '{$f}' is missing.";
            }
        }

        if ($result['valid']) {
            $raw = file_get_contents("{$path}/template.json");
            $json = json_decode($raw, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                $result['valid'] = false;
                $result['errors'][] = 'Invalid JSON in template.json: ' . json_last_error_msg();
            } else {
                $validation = $this->validateJsonStructure($json, $path);

                if ($validation['valid']) {
                    $context = $this->buildPreviewContext($json);
                    $templateErrors = $this->templateBuilder->buildTemplateFiles($path, $context)['errors'];

                    if ($templateErrors->any()) {
                        $result['valid']  = false;
                        $result['errors'] = array_merge(
                            $result['errors'],
                            $templateErrors->all()
                        );
                    } else {
                        $result['template_data'] = $json;
                    }
                } else {
                    $result['valid'] = false;
                    $result['errors'] = array_merge($result['errors'], $validation['errors']);
                }
            }
        }

        return $result;
    }

    private function validateAdditionalBuildFiles(array $data, string $dir): MessageBag
    {
        $errors = new MessageBag;

        if (!isset($data['additionalBuildFiles'])) {
            return $errors;
        }

        if (!is_array($data['additionalBuildFiles'])) {
            $errors->add('additionalBuildFiles', "The 'additionalBuildFiles' field must be an array.");
            return $errors;
        }

        $allowedExtensions = ['txt', 'json', 'js', 'css', 'html', 'mustache', 'xml', 'yaml', 'yml', 'md', 'svg'];

        foreach ($data['additionalBuildFiles'] as $file) {
            if (!is_string($file)) {
                $errors->add('additionalBuildFiles', "Each item in 'additionalBuildFiles' must be a string.");
                continue;
            }

            // Check if file exists in the template
            if (!file_exists($dir . '/' . $file)) {
                $errors->add('additionalBuildFiles', "File '{$file}' specified in additionalBuildFiles does not exist in the template.");
                continue;
            }

            // Check file extension
            $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (!in_array($extension, $allowedExtensions)) {
                $errors->add('additionalBuildFiles', "File '{$file}' has an unsupported extension. Allowed extensions: " . implode(', ', $allowedExtensions));
            }
        }

        return $errors;
    }

    public function validateJsonStructure(array $data, string $dir): array
    {
        $result = [
            'valid'  => true,
            'errors' => [],
        ];

        $placeholderErrors = $this->validatePlaceholders($data);
        if ($placeholderErrors->any()) {
            $result['valid']  = false;
            $result['errors'] = array_merge($result['errors'], $placeholderErrors->all());
        }

        $sectionErrors = $this->validateSections($data);
        if ($sectionErrors->any()) {
            $result['valid']  = false;
            $result['errors'] = array_merge($result['errors'], $sectionErrors->all());
        }

        $additionalBuildFilesErrors = $this->validateAdditionalBuildFiles($data, $dir);
        if ($additionalBuildFilesErrors->any()) {
            $result['valid']  = false;
            $result['errors'] = array_merge($result['errors'], $additionalBuildFilesErrors->all());
        }

        $allowed = ['placeholders', 'sections', 'additionalBuildFiles'];
        $extra   = array_diff(array_keys($data), $allowed);
        foreach ($extra as $bad) {
            $result['errors'][] = "Unknown key '{$bad}' at root level";
        }

        return $result;
    }

    private function validatePlaceholders(array $data): MessageBag
    {
        $rules = [
            'placeholders' => 'required|array',
        ];

        $validator = Validator::make($data, $rules);

        $validator->after(function (ValidatorContract $validator) use ($data) {
            $seen = [];

            foreach ($data['placeholders'] ?? [] as $key => $_) {
                if (!filter_var($key, FILTER_VALIDATE_URL)) {
                    $validator->errors()->add(
                        "placeholders.$key",
                        "Invalid URL used as a placeholder key: '{$key}'"
                    );
                }

                if (isset($seen[$key])) {
                    $validator->errors()->add(
                        "placeholders.$key",
                        "Duplicate placeholder URL key: '{$key}'"
                    );
                }

                $seen[$key] = true;
            }
        });

        $validator->fails();

        return $validator->errors();
    }

    private function validateSections(array $data): MessageBag
    {
        $rules = [
            'sections'            => 'required|array|min:1|max:128',
            'sections.*.id'       => 'required|string|min:1|max:512|distinct',
            'sections.*.name'     => 'required|string|min:1|max:512',
            'sections.*.fields'   => 'required|array|min:1',
        ];

        $messages = [];
        foreach ($data['sections'] ?? [] as $i => $section) {
            $messages["sections.{$i}.id.required"] = "sections.{$i}.id: the 'id' field is required and must be a non‐empty string.";
            $messages["sections.{$i}.id.string"] = "sections.{$i}.id: the 'id' field must be a string.";
            $messages["sections.{$i}.id.min"] = "sections.{$i}.id: the 'id' must be at least 1 character.";
            $messages["sections.{$i}.id.max"] = "sections.{$i}.id: the 'id' may not exceed 512 characters.";

            if (isset($section['id'])) {
                $messages["sections.{$i}.id.distinct"] = "sections.{$i}.id: duplicate section id '{$section['id']}' detected.";
            }

            $messages["sections.{$i}.name.required"] = "sections.{$i}.name: the 'name' field is required and must be a non‐empty string.";
            $messages["sections.{$i}.name.string"] = "sections.{$i}.name: the 'name' field must be a string.";
            $messages["sections.{$i}.name.min"] = "sections.{$i}.name: the 'name' must be at least 1 character.";
            $messages["sections.{$i}.name.max"] = "sections.{$i}.name: the 'name' may not exceed 512 characters.";

            $messages["sections.{$i}.fields.required"] = "sections.{$i}.fields: the 'fields' array is required.";
            $messages["sections.{$i}.fields.array"] = "sections.{$i}.fields: must be an array.";
            $messages["sections.{$i}.fields.min"] = "sections.{$i}.fields: you must have at least 1 field.";
        }

        $validator = Validator::make($data, $rules, $messages);

        $validator->after(function (ValidatorContract $v) use ($data) {
            foreach ($data['sections'] ?? [] as $si => $section) {
                $secKey = "sections.{$si}";

                $extra = array_diff(
                    array_keys($section),
                    $this->valid_section_keys
                );

                foreach ($extra as $bad) {
                    $v->errors()->add(
                        "{$secKey}.{$bad}",
                        "The key '{$bad}' is invalid for this section."
                    );
                }

                if (isset($section['fields']) && is_array($section['fields'])) {
                    $this->validateFieldDefinitions(
                        $v,
                        $section['fields'],
                        "{$secKey}.fields"
                    );
                }
            }
        });

        $validator->fails();

        return $validator->errors();
    }

    private function validateFieldDefinitions(
        ValidatorContract $v,
        array $fields,
        string $prefix,
        int $level = 1,
        bool $requiredIdentity = true
    ): void {
        if ($level > 3) {
            $v->errors()->add(
                $prefix,
                'Nesting deeper than 3 levels is not allowed.'
            );
            return;
        }

        $seenIds = [];

        $allowedTypes = [
            'text',
            'textarea',
            'image',
            'boolean',
            'number',
            'color',
            'font',
            'select',
            'array',
            'object',
        ];

        $typeList = implode(',', $allowedTypes);

        foreach ($fields as $i => $field) {
            $loc = "{$prefix}.{$i}";

            $base = [
                'type'        => "required|string|in:{$typeList}",
                'description' => 'sometimes|string',
            ];

            if ($requiredIdentity) {
                $base['id'] = 'required|string';
                $base['name'] = 'required|string';
            }

            $baseMsgs = [
                'id.required'        => "{$loc}.id: the 'id' field is required and must be a non-empty string.",
                'id.string'          => "{$loc}.id: the 'id' field must be a string.",
                'name.required'      => "{$loc}.name: the 'name' field is required and must be a non-empty string.",
                'name.string'        => "{$loc}.name: the 'name' field must be a string.",
                'type.required'      => "{$loc}.type: the 'type' field is required.",
                'type.string'        => "{$loc}.type: the 'type' field must be a string.",
                'type.in'            => "{$loc}.type: the 'type' must be one of {$typeList}.",
                'description.string' => "{$loc}.description: the 'description' field must be a string.",
            ];

            $check = Validator::make($field, $base, $baseMsgs);

            if ($check->fails()) {
                foreach ($check->errors()->all() as $err) {
                    $v->errors()->add($loc, $err);
                }
                continue;
            }

            if ($requiredIdentity) {
                if (in_array($field['id'], $seenIds, true)) {
                    $v->errors()->add(
                        "{$loc}.id",
                        "{$loc}.id: duplicate field ID '{$field['id']}' in the same level."
                    );
                } else {
                    $seenIds[] = $field['id'];
                }
            }

            $schema = [];
            $schemaMsgs  = [];
            switch ($field['type']) {
                case 'text':
                case 'textarea':
                    $schema['default'] = 'required|string';
                    $schemaMsgs = [
                        'default.required' => "{$loc}.default: the 'default' field is required for type '{$field['type']}'.",
                        'default.string'   => "{$loc}.default: the 'default' must be a string.",
                    ];
                    break;

                case 'image':
                    $schema['default'] = 'required|string|url';
                    $schemaMsgs = [
                        'default.required' => "{$loc}.default: the 'default' field is required for type 'image'.",
                        'default.string'   => "{$loc}.default: the 'default' must be a string.",
                        'default.url'      => "{$loc}.default: the 'default' must be a valid URL.",
                    ];
                    break;

                case 'boolean':
                    $schema['default'] = 'required|boolean';
                    $schemaMsgs = [
                        'default.required' => "{$loc}.default: the 'default' field is required for type 'boolean'.",
                        'default.boolean'  => "{$loc}.default: the 'default' must be true or false.",
                    ];
                    break;

                case 'number':
                    $schema['default'] = 'required|numeric';
                    $schemaMsgs = [
                        'default.required' => "{$loc}.default: the 'default' field is required for type 'number'.",
                        'default.numeric'  => "{$loc}.default: the 'default' must be a number.",
                    ];
                    break;

                case 'color':
                    $schema['default'] = [
                        'required',
                        'string',
                        'regex:/^#[0-9A-Fa-f]{6}$/',
                    ];
                    $schemaMsgs = [
                        'default.required' => "{$loc}.default: the 'default' field is required for type 'color'.",
                        'default.string'   => "{$loc}.default: the 'default' must be a string.",
                        'default.regex'    => "{$loc}.default: the 'default' must be a valid hex color.",
                    ];
                    break;

                case 'select':
                    $schema['options']          = 'required|array|min:1';
                    $schema['options.*.value']  = 'required|distinct';
                    $schema['options.*.label']  = 'required|string';
                    $opts = array_column($field['options'] ?? [], 'value');
                    $schema['default']          = ['required', Rule::in($opts)];
                    $schemaMsgs = [
                        'options.required'        => "{$loc}.options: the 'options' field is required for type 'select'.",
                        'options.array'           => "{$loc}.options: the 'options' must be an array.",
                        'options.min'             => "{$loc}.options: the 'options' must contain at least one item.",
                        'options.*.value.required' => "{$loc}.options.*.value: each option must have a 'value'.",
                        'options.*.label.required' => "{$loc}.options.*.label: each option must have a 'label'.",
                        'options.*.label.string'  => "{$loc}.options.*.label: each option 'label' must be a string.",
                        'default.required'        => "{$loc}.default: the 'default' field is required for type 'select'.",
                        'default.in'              => "{$loc}.default: the 'default' must be one of the option values.",
                    ];

                    if (isset($field['options'][$i]['value'])) {
                        $schemaMsgs['options.*.value.distinct'] = "{$loc}.options.*.value: duplicate option value '{$field['options'][$i]['value']}' detected.";
                    }

                    break;

                case 'font':
                    $schema['options']         = 'required|array|min:1';
                    $schema['options.*.value'] = 'required|distinct';
                    $schema['options.*.label'] = 'required|string';
                    $schema['allowCustom']     = 'nullable|boolean';

                    $opts = array_column($field['options'] ?? [], 'value');

                    $schema['default'] = ['required', Rule::in($opts)];
                    $schemaMsgs['default.required'] = "{$loc}.default: the 'default' field is required for type 'font'.";
                    $schemaMsgs['default.in']       = "{$loc}.default: the 'default' must be one of the option values.";

                    $schemaMsgs['options.required']         = "{$loc}.options: the 'options' field is required for type 'font'.";
                    $schemaMsgs['options.array']            = "{$loc}.options: the 'options' must be an array.";
                    $schemaMsgs['options.min']              = "{$loc}.options: the 'options' must contain at least one item.";
                    $schemaMsgs['options.*.value.required'] = "{$loc}.options.*.value: each option must have a 'value'.";
                    $schemaMsgs['options.*.label.required'] = "{$loc}.options.*.label: each option must have a 'label'.";
                    $schemaMsgs['options.*.label.string']   = "{$loc}.options.*.label: each option 'label' must be a string.";
                    $schemaMsgs['allowCustom.boolean'] = "{$loc}.allowCustom: the 'allowCustom' must be true or false or not set.";

                    if (isset($field['options'][$i]['value'])) {
                        $schemaMsgs['options.*.value.distinct'] = "{$loc}.options.*.value: duplicate option value '{$field['options'][$i]['value']}' detected.";
                    }

                    break;

                case 'object':
                    $schema['fields']  = 'required|array|min:1';
                    $schemaMsgs = [
                        'fields.required'  => "{$loc}.fields: the 'fields' field is required for type 'object'.",
                        'fields.array'     => "{$loc}.fields: the 'fields' must be an array.",
                        'fields.min'       => "{$loc}.fields: the 'fields' must contain at least one item.",
                    ];
                    break;

                case 'array':
                    $schema['itemType'] = 'required|array';
                    $schema['default']  = 'required|array';
                    $schemaMsgs = [
                        'itemType.required' => "{$loc}.itemType: the 'itemType' field is required for type 'array'.",
                        'itemType.array'    => "{$loc}.itemType: the 'itemType' must be an array.",
                        'default.required'  => "{$loc}.default: the 'default' field is required for type 'array'.",
                        'default.array'     => "{$loc}.default: the 'default' must be an array.",
                    ];
                    break;
            }

            $check = Validator::make($field, $schema, $schemaMsgs);
            if ($check->fails()) {
                foreach ($check->errors()->all() as $err) {
                    $v->errors()->add($loc, $err);
                }
            }

            $allowed = ['id', 'name', 'type', 'description', 'default'];
            switch ($field['type']) {
                case 'select':
                    $allowed[] = 'options';
                    break;
                case 'font':
                    $allowed[] = 'options';
                    $allowed[] = 'allowCustom';
                    break;
                case 'object':
                    $allowed[] = 'fields';
                    break;
                case 'array':
                    $allowed[] = 'itemType';
                    break;
            }

            $extra = array_diff(array_keys($field), $allowed);

            foreach ($extra as $bad) {
                $v->errors()->add(
                    "{$loc}.{$bad}",
                    "{$loc}.{$bad}: the key '{$bad}' is invalid for this field."
                );
            }

            if ($field['type'] === 'object') {
                if (isset($field['fields'])) {
                    $this->validateFieldDefinitions(
                        $v,
                        $field['fields'],
                        "{$loc}.fields",
                        $level + 1,
                        false
                    );
                }
            }

            if ($field['type'] === 'array') {
                if (isset($field['itemType'])) {
                    $this->validateFieldDefinitions(
                        $v,
                        [$field['itemType']],
                        "{$loc}.itemType",
                        $level + 1,
                        false
                    );

                    if (isset($field['default'])) {

                        foreach ($field['default'] as $j => $val) {
                            $this->validateFieldValues(
                                $v,
                                $field['itemType'],
                                $val,
                                "{$loc}.default.{$j}",
                                $level + 1
                            );
                        }
                    }
                }
            }
        }
    }

    private function validateFieldValues(
        ValidatorContract $v,
        array $schema,
        $value,
        string $prefix,
        int $level = 1
    ): void {
        if ($level > 3) {
            return;
        }

        switch ($schema['type']) {
            case 'text':
            case 'textarea':
                $rules = ['value' => 'nullable|string'];
                $messages = [
                    'value.string' => "{$prefix}: the 'value' must be a string."
                ];
                break;

            case 'image':
                $rules = ['value' => 'nullable|string|url'];
                $messages = [
                    'value.string' => "{$prefix}: the 'value' must be a string.",
                    'value.url'    => "{$prefix}: the 'value' must be a valid URL."
                ];
                break;

            case 'boolean':
                $rules = ['value' => 'nullable|boolean'];
                $messages = [
                    'value.boolean' => "{$prefix}: the 'value' must be true or false."
                ];
                break;

            case 'number':
                $rules = ['value' => 'nullable|numeric'];
                $messages = [
                    'value.numeric' => "{$prefix}: the 'value' must be a number."
                ];
                break;

            case 'color':
                $rules = ['value' => [
                    'nullable',
                    'string',
                    'regex:/^#[0-9A-Fa-f]{6}$/',
                ]];
                $messages = [
                    'value.string' => "{$prefix}: the 'value' must be a string.",
                    'value.regex'  => "{$prefix}: the 'value' must be a valid hex color."
                ];
                break;

            case 'select':
                $rules = ['value' => [
                    'nullable',
                    Rule::in(array_column($schema['options'], 'value')),
                ]];
                $messages = [
                    'value.in' => "{$prefix}: the 'value' must be one of the allowed option values."
                ];
                break;

            case 'font':
                $opts = array_column($schema['options'], 'value');
                $rules = ['value' => ['nullable', Rule::in($opts)]];
                $messages = [
                    'value.in' => "{$prefix}: the 'value' must be one of the allowed option values."
                ];
                break;

            case 'object':
                if (!is_array($value)) {
                    $v->errors()->add($prefix, "{$prefix}, Must be an object.");
                    return;
                }

                if (isset($schema['fields'])) {
                    foreach ($schema['fields'] as $sub) {
                        $this->validateFieldValues(
                            $v,
                            $sub,
                            $value[$sub['id']] ?? null,
                            "{$prefix}.{$sub['id']}",
                            $level + 1
                        );
                    }
                }

                return;

            case 'array':
                if (! is_array($value)) {
                    $v->errors()->add($prefix, 'Expected an array.');
                    return;
                }

                foreach ($value as $k => $it) {
                    $this->validateFieldValues(
                        $v,
                        $schema['itemType'],
                        $it,
                        "{$prefix}.{$k}",
                        $level + 1
                    );
                }

                return;

            default:
                return;
        }

        $check = Validator::make(['value' => $value], $rules, $messages);
        if ($check->fails()) {
            foreach ($check->errors()->all() as $err) {
                $v->errors()->add($prefix, $err);
            }
        }
    }

    public static function buildPreviewContext(array $data): array
    {
        $ctx = [];

        foreach ($data['sections'] as $section) {
            $sid = $section['id'];
            $ctx[$sid] = [];

            foreach ($section['fields'] as $field) {
                $fid = $field['id'];

                switch ($field['type']) {
                    case 'object':
                        $obj = [];

                        foreach ($field['fields'] as $sub) {
                            $obj[$sub['id']] = $sub['default'];
                        }

                        $ctx[$sid][$fid] = $obj;

                        break;

                    case 'array':
                        $ctx[$sid][$fid] = $field['default'];

                        break;

                    default:
                        $ctx[$sid][$fid] = $field['default'];
                }
            }
        }

        $ctx['seoId'] = -1;

        $ctx['lang'] = 'en';

        return $ctx;
    }


    public function validateSiteData(array $templateData, array $siteData): array
    {
        $result = ['valid' => true, 'errors' => []];

        $ctx = self::buildPreviewContext($templateData);

        $structureValidation = $this->checkDataAgainstTemplate($ctx, $siteData);

        if (!$structureValidation['valid']) {
            $result['valid'] = false;
            $result['errors'] = array_merge(
                $result['errors'],
                $structureValidation['errors']
            );
        }

        return $result;
    }

    private function checkDataAgainstTemplate($template, $data): array
    {
        $result = ['valid' => true, 'errors' => []];

        $this->validateDataStructureRecursive($template, $data, '', $result);

        return $result;
    }

    private function validateDataStructureRecursive(
        $template,
        $data,
        string $path,
        array &$result
    ): void {
        if ($template !== null && $data === null) {
            $result['valid'] = false;
            $result['errors'][] = "Missing required field at path: $path";
            return;
        }

        if (is_array($template) && is_array($data)) {
            $isTemplateAssoc = $this->isAssociativeArray($template);
            $isDataAssoc = $this->isAssociativeArray($data);

            if ($isTemplateAssoc !== $isDataAssoc) {
                $result['valid'] = false;
                $result['errors'][] =
                    "Array type mismatch at path: $path";
                return;
            }

            if ($isTemplateAssoc) {
                foreach ($template as $key => $templateValue) {
                    $currentPath = $path ? "$path.$key" : $key;
                    $dataValue = $data[$key] ?? null;

                    $this->validateDataStructureRecursive(
                        $templateValue,
                        $dataValue,
                        $currentPath,
                        $result
                    );
                }
            } else {
                if (count($data) > 0 && count($template) > 0) {
                    $this->validateDataStructureRecursive(
                        $template[0],
                        $data[0],
                        "$path[0]",
                        $result
                    );
                }
            }
        }
    }

    private function isAssociativeArray(array $array): bool
    {
        if (empty($array)) {
            return false;
        }
        return array_keys($array) !== range(0, count($array) - 1);
    }
}
