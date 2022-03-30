import {
  Construction,
  Copy,
  Download,
  Edit,
  ExternalLink,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Site } from "@/api/types";
import { siteMutations, siteQueries } from "../queries";
import { Loader } from "@/components/ui/loader";
import { EditSiteSheet } from "./edit-site-sheet";
import React from "react";
import { DeleteSiteConfirmationDialog } from "./delete-site-confirmation-dialog";
import { Link } from "react-router-dom";

export const SiteTableActions = (site: Site) => {
  const [isEditSheetOpen, setIsEditSheetOpen] = React.useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = React.useState(false);

  const generateZipQuery = siteQueries.useGenerateSiteZipQuery(String(site.id));

  const { mutation: duplicateSiteMutation } =
    siteMutations.useDuplicateSiteMutation();

  const handleDownloadSite = () => {
    generateZipQuery.refetch().then(({ data }) => {
      if (!data) return;

      const url = URL.createObjectURL(data);

      const a = document.createElement("a");

      a.href = url;
      a.download = `site-${site.name}.zip`;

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

          <DropdownMenuItem asChild>
            <Link to={`/dashboard/sites/constructor/${site.id}`}>
              <Construction className="mr-2 h-4 w-4" />
              Перейти в конструктор
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() =>
              duplicateSiteMutation.mutate({
                params: { path: { id: String(site.id) } },
              })
            }
          >
            <Copy className="mr-2 h-4 w-4" />
            Дублировать
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setIsEditSheetOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Редактировать
          </DropdownMenuItem>

          <DropdownMenuItem asChild disabled={!site.repo_url}>
            <a href={site.repo_url ?? "#"} target="_blank">
              <ExternalLink className="mr-2 h-4 w-4" />
              Перейти на сайт
            </a>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleDownloadSite}>
            <Download className="mr-2 h-4 w-4" />
            Скачать
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setIsAlertDialogOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteSiteConfirmationDialog
        site={site}
        open={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      />

      <EditSiteSheet
        site={site}
        open={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
      />

      <Loader
        showLoader={generateZipQuery.isFetching}
        className={"fixed inset-0 bg-background/50"}
      />
    </>
  );
};
