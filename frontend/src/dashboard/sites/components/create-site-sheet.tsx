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
import { CreateSiteSchema, siteSchemas } from "../schema";
import { siteMutations } from "../queries";
import { Textarea } from "@/components/ui/textarea";
import { TemplateCombobox } from "./template-combobox";
import { TagCombobox } from "./tag-combobox";

export const CreateSiteSheet = (props: React.ComponentProps<typeof Sheet>) => {
  const onOpenChange = (open: boolean) => {
    form.reset();
    props.onOpenChange?.(open);
  };

  const form = useForm<CreateSiteSchema>({
    resolver: zodResolver(siteSchemas.createSiteSchema),
    defaultValues: {
      name: "",
      description: "",
      tags: [],
    },
  });

  console.log(form.getValues("tags"));
  console.log(form.formState.errors);

  const { mutation: createSiteMutation } =
    siteMutations.useCreateSiteMutation();

  const onSubmit = async (data: CreateSiteSchema) => {
    const res = await createSiteMutation.mutateAsync({
      body: data,
    });

    if (res.status === 200) {
      onOpenChange(false);
    }
  };

  return (
    <Sheet {...{ ...props, onOpenChange }}>
      <FormProvider {...form}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Создание сайта</SheetTitle>
          </SheetHeader>

          <form
            id="create-site-form"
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
              name="template_id"
              register={(field) => {
                return (
                  <TemplateCombobox
                    isInvalid={Boolean(
                      form.formState.errors.template_id?.message,
                    )}
                    status={"active"}
                    singleValue
                    onChange={(templates) =>
                      field.onChange(templates.at(0)?.id)
                    }
                  />
                );
              }}
            />

            <FormField
              label="Теги"
              name="tags"
              register={(field) => {
                return (
                  <TagCombobox
                    isInvalid={Boolean(form.formState.errors.tags?.message)}
                    allowCreate
                    onChange={(tags) =>
                      field.onChange(tags.map((tag) => tag.id))
                    }
                  />
                );
              }}
            />
          </form>

          <SheetFooter className="mt-0">
            <LoadingButton
              showLoading={createSiteMutation.isPending}
              type="submit"
              form="create-site-form"
            >
              Сохранить
            </LoadingButton>
          </SheetFooter>
        </SheetContent>
      </FormProvider>
    </Sheet>
  );
};
