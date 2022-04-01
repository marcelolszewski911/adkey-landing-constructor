import * as React from "react";
import { Download, Edit, MoreHorizontal, Redo2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Template } from "@/api/types";
import { DeleteTemplateConfirmationDialog } from "./delete-template-confirmation-dialog";
import { EditTemplateSheet } from "./edit-template-sheet";
import { templateMutations, templateQueries } from "../queries";
import { Loader } from "@/components/ui/loader";

export const TemplateTableActions = (template: Template) => {
  const [isEditSheetOpen, setIsEditSheetOpen] = React.useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = React.useState(false);

  const { mutation: restoreTemplateMutation } =
    templateMutations.useRestoreTemplateMutation();

  const downloadTemplateQuery = templateQueries.useTemplateDownloadQuery(
    String(template.id),
  );

  const handleRestoreTemplate = () => {
    restoreTemplateMutation.mutate({
      params: { path: { id: String(template.id) } },
    });
  };

  const handleDownloadTemplate = () => {
    downloadTemplateQuery.refetch().then(({ data }) => {
      if (!data) return;

      const url = URL.createObjectURL(data);

      const a = document.createElement("a");

      a.href = url;
      a.download = `template-${template.name}.zip`;

      document.body.appendChild(a);

      a.click();
      a.remove();

      URL.revokeObjectURL(url);
    });
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Меню действий </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Действия</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setIsEditSheetOpen(true)}
            disabled={template.is_deleted}
          >
            <Edit className="mr-2 h-4 w-4" />
            Редактировать
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleDownloadTemplate}
            disabled={template.is_deleted}
          >
            <Download className="mr-2 h-4 w-4" />
            Скачать
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {template.is_deleted ? (
            <DropdownMenuItem onClick={handleRestoreTemplate}>
              <Redo2 className="mr-2 h-4 w-4 rotate-y-180" />
              Восстановить
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => setIsAlertDialogOpen(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Удалить
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteTemplateConfirmationDialog
        template={template}
        open={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      />

      <EditTemplateSheet
        template={template}
        open={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
      />

      <Loader
        showLoader={downloadTemplateQuery.isFetching}
        className={"fixed inset-0 bg-background/50"}
      />
    </>
  );
};
