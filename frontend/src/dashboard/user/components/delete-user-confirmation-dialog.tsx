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
import { userMutations } from "../queries";
import { User } from "@/api/types";

export const DeleteUserConfirmationDialog = (
  props: React.ComponentProps<typeof AlertDialog> & { user: User },
) => {
  const { user, ...rest } = props;

  const { mutation: deleteUserMutation } =
    userMutations.useDeleteUserMutation();

  const handleDeleteUser = () => {
    deleteUserMutation.mutate({
      params: { path: { id: String(user.id) } },
    });
  };

  return (
    <AlertDialog {...rest}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить пользователя?</AlertDialogTitle>
          <AlertDialogDescription>
            Это действие необратимо. Это действие приведет к удалению аккаунта
            пользователя <strong>{user.name}</strong> и всех его данных
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отменить</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteUser}>
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
