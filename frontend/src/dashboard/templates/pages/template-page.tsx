import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import React from "react";
import { useAuth } from "@/auth/hooks/use-auth";
import { ROLES } from "@/api/const";
import { CreateTemplateSheet } from "../components/create-template-sheet";
import { TemplateTable } from "../components";

export function TemplatePage() {
  const [isCreateTemplateSheetOpen, setIsCreateTemplateSheetOpen] =
    React.useState(false);

  const { user } = useAuth();

  if (!user) return null;

  if (!user.roles.find((role) => role.name === ROLES.user)) return null;

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardContent>
        <Card>
          <CardHeader className={"flex flex-row items-center justify-between"}>
            <CardTitle>Шаблоны</CardTitle>

            <Button
              className={"hidden md:flex"}
              onClick={() => setIsCreateTemplateSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
              Добавить шаблон
            </Button>

            <Button
              className={"md:hidden"}
              onClick={() => setIsCreateTemplateSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <TemplateTable />
          </CardContent>
        </Card>
      </CardContent>

      <CreateTemplateSheet
        open={isCreateTemplateSheetOpen}
        onOpenChange={setIsCreateTemplateSheetOpen}
      />
    </Card>
  );
}
