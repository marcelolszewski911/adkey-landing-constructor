import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import React from "react";
import { UserTable, CreateUserSheet } from "../components";
import { useAuth } from "@/auth/hooks/use-auth";
import { ROLES } from "@/api/const";

export function UserPage() {
  const [isCreateUserSheetOpen, setIsCreateUserSheetOpen] =
    React.useState(false);

  const { user } = useAuth();

  if (!user) return null;

  if (!user.roles.find((role) => role.name === ROLES.admin)) return null;

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardContent>
        <Card>
          <CardHeader className={"flex flex-row items-center justify-between"}>
            <CardTitle>Пользователи</CardTitle>

            <Button
              className={"hidden md:flex"}
              onClick={() => setIsCreateUserSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
              Добавить пользователя
            </Button>

            <Button
              className={"md:hidden"}
              onClick={() => setIsCreateUserSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <UserTable />
          </CardContent>
        </Card>
      </CardContent>

      <CreateUserSheet
        open={isCreateUserSheetOpen}
        onOpenChange={setIsCreateUserSheetOpen}
      />
    </Card>
  );
}
