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
import { Site } from "@/api/types";

export const EditSiteSheet = (
  props: React.ComponentProps<typeof Sheet> & { site: Site },
) => {
  const onOpenChange = (open: boolean) => {
    form.reset();
    props.onOpenChange?.(open);
  };

  const form = useForm<CreateSiteSchema>({
    resolver: zodResolver(siteSchemas.createSiteSchema),
    defaultValues: {
      name: props.site.name,
      description: props.site.description ?? "",
      tags: props.site.tags?.map((tag) => tag.id) ?? [],
      template_id: props.site.template?.id ?? -1,
    },
  });

  const { mutation: editSiteMutation } = siteMutations.useEditSiteMutation();

  const onSubmit = async (data: CreateSiteSchema) => {
    const res = await editSiteMutation.mutateAsync({
      params: { path: { id: String(props.site.id) } },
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
            <SheetTitle>Редактирование сайта</SheetTitle>
          </SheetHeader>

          <form
            id="edit-site-form"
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
                    defaultValue={
                      props.site.template ? [props.site.template] : []
                    }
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
                    defaultValue={props.site.tags ?? []}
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
              showLoading={editSiteMutation.isPending}
              type="submit"
              form="edit-site-form"
            >
              Сохранить
            </LoadingButton>
          </SheetFooter>
        </SheetContent>
      </FormProvider>
    </Sheet>
  );
};
