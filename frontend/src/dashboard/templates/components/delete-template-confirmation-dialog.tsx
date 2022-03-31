import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { templateMutations } from "../queries";
import { Template } from "@/api/types";

export const DeleteTemplateConfirmationDialog = (
  props: React.ComponentProps<typeof AlertDialog> & { template: Template },
) => {
  const { template, ...rest } = props;

  const { mutation: deleteTemplateMutation } =
    templateMutations.useDeleteTemplateMutation();

  const handleDeleteTemplate = () => {
    deleteTemplateMutation.mutate({
      params: { path: { id: String(template.id) } },
    });
  };

  return (
    <AlertDialog {...rest}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить шаблон?</AlertDialogTitle>
          <AlertDialogDescription>
            Шаблон будет удален из списка шаблонов и больше не сможет быть
            использован для создания сайтов. Этот шаблон использует{" "}
            <strong>{template.sites_count} сайтов</strong>. Шаблон всегда можно
            восстановить
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отменить</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteTemplate}>
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
