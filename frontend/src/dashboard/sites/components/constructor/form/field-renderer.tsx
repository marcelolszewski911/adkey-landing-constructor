import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import get from "lodash.get";
import { FieldConfig } from "../types";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";
import {
  Settings,
  Palette,
  Type,
  ImageIcon,
  FileText,
  ToggleLeft,
  Hash,
  List,
  Layers,
  PlusCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FontCombobox } from "./font-combobox";
import { FormField } from "@/components/ui/form-field";
import { ImageUploader } from "./image-uploader";

type FieldRenderProps = {
  field: FieldConfig;
  path: string;
  register: ReturnType<typeof useForm>["register"];
  control: ReturnType<typeof useForm>["control"];
  errors: ReturnType<typeof useForm>["formState"]["errors"] | undefined;
};

const getFieldIcon = (type: string) => {
  switch (type) {
    case "text":
      return <Type className="h-3.5 w-3.5" />;
    case "textarea":
      return <FileText className="h-3.5 w-3.5" />;
    case "image":
      return <ImageIcon className="h-3.5 w-3.5" />;
    case "boolean":
      return <ToggleLeft className="h-3.5 w-3.5" />;
    case "number":
      return <Hash className="h-3.5 w-3.5" />;
    case "color":
      return <Palette className="h-3.5 w-3.5" />;
    case "select":
      return <List className="h-3.5 w-3.5" />;
    case "font":
      return <Type className="h-3.5 w-3.5" />;
    case "object":
      return <Layers className="h-3.5 w-3.5" />;
    case "array":
      return <List className="h-3.5 w-3.5" />;
    default:
      return <Settings className="h-3.5 w-3.5" />;
  }
};

const getLabel = (field: FieldConfig) => {
  return (
    <div className="inline-flex items-center gap-2">
      <div className="bg-muted rounded-lg p-1.5 shrink-0">
        {getFieldIcon(field.type)}
      </div>

      {field.name}
    </div>
  );
};

export const FieldRenderer: React.FC<FieldRenderProps> = ({
  field,
  path,
  register,
  control,
  errors,
}) => {
  const name = field.id ? `${path}.${field.id}` : path;

  const error = get(errors, `${name}`);

  switch (field.type) {
    case "text":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(field) => <Input {...field} />}
        />
      );

    case "textarea":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(field) => <Textarea rows={4} {...field} />}
        />
      );

    case "image":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(formField) => (
            <ImageUploaderWrapper
              hasError={!!error?.message}
              onImageChange={(url) => formField.onChange(url)}
              defaultImageUrl={formField.value}
            />
          )}
        />
      );

    case "boolean":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(field) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      );

    case "number":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(field) => <Input {...field} type="number" />}
        />
      );

    case "color":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(field) => (
            <div className="flex gap-1">
              <Input {...field} className="flex-1" />

              <Input
                {...field}
                type="color"
                className="w-9 rounded-md border p-0.5 shrink-0"
              />
            </div>
          )}
        />
      );

    case "select":
      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(formField) => (
            <Select value={formField.value} onValueChange={formField.onChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Выберите значение" />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      );

    case "font":
      const defaultValue = field.options.find(
        (option) => option.value === field.default,
      );

      if (!defaultValue) return null;

      return (
        <FormField
          name={name}
          label={getLabel(field)}
          description={field.description}
          register={(formField) => (
            <FontCombobox
              fonts={field.options}
              value={formField.value}
              onFontChange={(option) => {
                formField.onChange(option);
              }}
              hasError={!!error?.message}
            />
          )}
        />
      );

    case "object":
      return (
        <Accordion type="multiple" defaultValue={[field.id]}>
          <AccordionItem value={field.id} className="relative">
            <AccordionTrigger className="py-1">
              <div className="flex flex-col gap-1">
                <span className="group-hover:underline flex items-center">
                  {getLabel(field)}

                  {error && (
                    <Badge
                      variant="destructive"
                      className="ml-2 rounded-full text-transparent w-2 h-2 p-0"
                    ></Badge>
                  )}
                </span>

                {field.description && (
                  <span className="text-muted-foreground text-sm">
                    {field.description}
                  </span>
                )}
              </div>
            </AccordionTrigger>

            <AccordionContent>
              {field.fields.map((child) => (
                <div className="grid gap-4 py-2 border-l pl-4">
                  <FieldRenderer
                    field={child}
                    path={name}
                    register={register}
                    control={control}
                    errors={errors}
                  />
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      );

    case "array":
      return (
        <Accordion type="multiple" defaultValue={[field.id]}>
          <AccordionItem value={field.id} className="relative">
            <AccordionTrigger className="py-1">
              <div className="flex flex-col gap-1">
                <span className="group-hover:underline flex items-center">
                  {getLabel(field)}

                  {error && (
                    <Badge
                      variant="destructive"
                      className="ml-2 rounded-full text-transparent w-2 h-2 p-0"
                    ></Badge>
                  )}
                </span>

                {field.description && (
                  <span className="text-muted-foreground text-sm">
                    {field.description}
                  </span>
                )}
              </div>
            </AccordionTrigger>

            <AccordionContent>
              <ArrayField
                field={field}
                path={path}
                register={register}
                control={control}
                errors={errors}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      );
  }
};

type ArrayFieldProps = {
  field: Extract<FieldConfig, { type: "array" }>;
  path: string;
  register: any;
  control: ReturnType<typeof useForm>["control"];
  errors: any;
};

const ArrayField: React.FC<ArrayFieldProps> = ({
  field,
  path,
  register,
  control,
  errors,
}) => {
  const name = `${path}.${field.id}`;
  const arr = useFieldArray({ control, name });

  return (
    <div className="grid gap-4 border-l pl-4">
      <div className="grid gap-4">
        {arr.fields.map((item, i) => (
          <div
            key={item.id + path}
            className="border-b grid gap-4 py-2 last:border-0 relative"
          >
            <Button
              variant={"ghost"}
              size={"icon"}
              className="absolute top-1 right-0 z-10 mt-1 mr-0.5 dark:bg-secondary dark:hover:bg-secondary/80 dark:border-input size-7"
              onClick={() => arr.remove(i)}
              type="button"
            >
              <X className="h-4 w-4" />
            </Button>

            {field.itemType.type === "object" ? (
              field.itemType.fields.map((child) => (
                <FieldRenderer
                  key={child.id + path}
                  field={child}
                  path={`${name}.${i}`}
                  register={register}
                  control={control}
                  errors={errors?.[field.id]?.[i]}
                />
              ))
            ) : (
              <FieldRenderer
                field={field.itemType}
                path={`${name}.${i}`}
                register={register}
                control={control}
                errors={errors?.[field.id]?.[i]}
              />
            )}
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant={"outline"}
        onClick={() =>
          arr.append((field.default?.length ? field.default[0] : {}) as any)
        }
      >
        <PlusCircle className="h-4 w-4" />
        Добавить
      </Button>
    </div>
  );
};

const ImageUploaderWrapper = (
  props: React.ComponentPropsWithoutRef<typeof ImageUploader>,
) => {
  const form = useFormContext();

  return (
    <ImageUploader
      {...props}
      compression={form.watch("compression")}
      setCompression={(value) => form.setValue("compression", value)}
    />
  );
};
