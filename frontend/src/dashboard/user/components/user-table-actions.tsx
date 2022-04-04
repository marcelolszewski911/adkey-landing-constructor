import * as React from "react";
import { Key, MoreHorizontal, Trash2, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResetPasswordSheet } from "./reset-password-sheet";
import { DeleteUserConfirmationDialog } from "./delete-user-confirmation-dialog";
import { EditUserSheet } from "./edit-user-sheet";
import { User } from "@/api/types";
import { useAuth } from "@/auth/hooks";

export const UserTableActions = (user: User) => {
  const { user: currentUser } = useAuth();

  const [isEditSheetOpen, setIsEditSheetOpen] = React.useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = React.useState(false);
  const [isPasswordSheetOpen, setIsPasswordSheetOpen] = React.useState(false);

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
          <DropdownMenuItem onClick={() => setIsEditSheetOpen(true)}>
            <UserCog className="mr-2 h-4 w-4" />
            Редактировать
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setIsPasswordSheetOpen(true)}>
            <Key className="mr-2 h-4 w-4" />
            Сбросить пароль
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={user.id === currentUser?.id}
            className="text-destructive"
            onClick={() => setIsAlertDialogOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteUserConfirmationDialog
        user={user}
        open={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      />

      <EditUserSheet
        user={user}
        open={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
      />

      <ResetPasswordSheet
        user={user}
        open={isPasswordSheetOpen}
        onOpenChange={setIsPasswordSheetOpen}
      />
    </>
  );
};
