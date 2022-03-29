export type TemplateConfig = {
  placeholders: Record<string, any>;
  sections: SectionConfig[];
};

export interface SectionConfig {
  id: string;
  name: string;
  description?: string;
  fields: FieldConfig[];
}

export type FieldConfig =
  | StringFieldConfig
  | ImageFieldConfig
  | BooleanFieldConfig
  | NumberFieldConfig
  | ColorFieldConfig
  | SelectFieldConfig
  | FontFieldConfig
  | ObjectFieldConfig
  | ArrayFieldConfig;

export interface BaseFieldConfig {
  id: string;
  name: string;
  description?: string;
}

export interface StringFieldConfig extends BaseFieldConfig {
  type: "text" | "textarea";
  default: string;
}

export interface ImageFieldConfig extends BaseFieldConfig {
  type: "image";
  default: string;
}

export interface BooleanFieldConfig extends BaseFieldConfig {
  type: "boolean";
  default: boolean;
}

export interface NumberFieldConfig extends BaseFieldConfig {
  type: "number";
  default: number;
}

export interface ColorFieldConfig extends BaseFieldConfig {
  type: "color";
  default: string;
}

export interface Option {
  value: string;
  label: string;
}

export interface FontOption extends Option {
  isCustom?: boolean;
}

export interface SelectFieldConfig extends BaseFieldConfig {
  type: "select";
  options: Option[];
  default: string;
}

export interface FontFieldConfig extends BaseFieldConfig {
  type: "font";
  options: FontOption[];
  allowCustom?: boolean;
  default: string;
}

export interface ObjectFieldConfig extends BaseFieldConfig {
  type: "object";
  fields: FieldConfig[];
  default: Record<string, any>;
}

export interface ArrayFieldConfig extends BaseFieldConfig {
  type: "array";
  itemType: FieldConfig & { fields: FieldConfig[] };
  default: any[];
}

export type TemplateFile = {
  path: string;
  content: string | Blob;
  url?: string;
}

export type Language = {
  code: string;
  name: string;
  isDefault: boolean;
}