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
import { siteMutations } from "../queries";
import { Site } from "@/api/types";

export const DeleteSiteConfirmationDialog = (
  props: React.ComponentProps<typeof AlertDialog> & { site: Site },
) => {
  const { site, ...rest } = props;

  const { mutation: deleteSiteMutation } =
    siteMutations.useDeleteSiteMutation();

  const handleDeleteSite = () => {
    deleteSiteMutation.mutate({
      params: { path: { id: String(site.id) } },
    });
  };

  return (
    <AlertDialog {...rest}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить сайт?</AlertDialogTitle>
          <AlertDialogDescription>
            Сайт будет удален из списка сайтов и больше не сможет быть
            использован.
            {site.seo_id && (
              <span className="text-destructive">
                Внимание! Этот сайт зарегистрирован в сео панели и не будет
                удалён из неё
              </span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отменить</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteSite}>
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
