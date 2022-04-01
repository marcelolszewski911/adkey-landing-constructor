import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { EditTemplateSchema, templateSchemas } from "../schema";
import { templateMutations } from "../queries";
import { Textarea } from "@/components/ui/textarea";
import { Template } from "@/api/types";
import { TemplateErrorsDialog } from "./template-errors-dialog";

export const EditTemplateSheet = (
  props: React.ComponentProps<typeof Sheet> & { template: Template },
) => {
  const { template, ...rest } = props;

  const onOpenChange = (open: boolean) => {
    form.reset();
    rest.onOpenChange?.(open);
  };

  const [templateErros, setTemplateErros] = React.useState<string[]>([]);

  const form = useForm<EditTemplateSchema>({
    resolver: zodResolver(templateSchemas.editTemplateSchema),
    defaultValues: {
      name: template.name,
      description: template.description ?? "",
    },
  });

  const { mutation: editTemplateMutation } =
    templateMutations.useEditTemplateMutation();

  const onSubmit = async (data: EditTemplateSchema) => {
    const res = await editTemplateMutation.mutateAsync({
      params: { path: { id: String(template.id) } },
      body: {
        name: data.name,
        description: data.description,
        template_file: data.template_file,
      },
    });

    if (res.status === 422) {
      setTemplateErros(
        Object.entries(res.errors).map(([key, value]) => {
          return `${key}: ${value}`;
        }),
      );
    }

    if (res.status === 200) {
      onOpenChange(false);
    }
  };

  return (
    <>
      <Sheet {...{ ...rest, onOpenChange }}>
        <FormProvider {...form}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Редактирование шаблона</SheetTitle>
              <SheetDescription>
                Редактирование шаблона <strong>{template.name}</strong>
              </SheetDescription>
            </SheetHeader>

            <form
              id="edit-template-form"
              className="space-y-4 px-4"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                label="Название"
                name="name"
                register={(field) => {
                  return <Input {...field} />;
                }}
              />

              <FormField
                label="Описание"
                name="description"
                register={(field) => {
                  return <Textarea {...field} />;
                }}
              />

              <FormField
                label="Шаблон (необязательно)"
                name="template_file"
                description="Файл должен быть ZIP архивом (не более 10 Мб)"
                register={(field) => {
                  const { value, onChange, ...rest } = field;

                  return (
                    <Input
                      type="file"
                      accept=".zip,application/zip,application/x-zip-compressed"
                      onChange={(e) => onChange(e.target.files?.item(0))}
                      {...rest}
                    />
                  );
                }}
              />
            </form>

            <SheetFooter className="mt-0">
              <LoadingButton
                showLoading={editTemplateMutation.isPending}
                type="submit"
                form="edit-template-form"
              >
                Сохранить
              </LoadingButton>
            </SheetFooter>
          </SheetContent>
        </FormProvider>
      </Sheet>

      <TemplateErrorsDialog
        errors={templateErros}
        setErrors={setTemplateErros}
      />
    </>
  );
};
