import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { CreateTemplateSchema, templateSchemas } from "../schema";
import { templateMutations } from "../queries";
import { Textarea } from "@/components/ui/textarea";
import { TemplateErrorsDialog } from "./template-errors-dialog";

export const CreateTemplateSheet = (
  props: React.ComponentProps<typeof Sheet>,
) => {
  const onOpenChange = (open: boolean) => {
    form.reset();
    props.onOpenChange?.(open);
  };

  const [templateErros, setTemplateErros] = React.useState<string[]>([]);

  const form = useForm<CreateTemplateSchema>({
    resolver: zodResolver(templateSchemas.createTemplateSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const { mutation: createTemplateMutation } =
    templateMutations.useCreateTemplateMutation();

  const onSubmit = async (data: CreateTemplateSchema) => {
    const res = await createTemplateMutation.mutateAsync({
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
      <Sheet {...{ ...props, onOpenChange }}>
        <FormProvider {...form}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Создание шаблона</SheetTitle>
            </SheetHeader>

            <form
              id="create-template-form"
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
                label="Шаблон"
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
                showLoading={createTemplateMutation.isPending}
                type="submit"
                form="create-template-form"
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
