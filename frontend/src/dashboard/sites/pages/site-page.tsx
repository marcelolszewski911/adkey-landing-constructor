import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import React from "react";
import { useAuth } from "@/auth/hooks/use-auth";
import { ROLES } from "@/api/const";
import { SiteTable } from "../components";
import { CreateSiteSheet } from "../components";

export function SitePage() {
  const [isCreateSiteSheetOpen, setIsCreateSiteSheetOpen] =
    React.useState(false);

  const { user } = useAuth();

  if (!user) return null;

  if (!user.roles.find((role) => role.name === ROLES.user)) return null;

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardContent>
        <Card>
          <CardHeader className={"flex flex-row items-center justify-between"}>
            <CardTitle>Cайты</CardTitle>

            <Button
              className={"hidden md:flex"}
              onClick={() => setIsCreateSiteSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
              Добавить сайт
            </Button>

            <Button
              className={"md:hidden"}
              onClick={() => setIsCreateSiteSheetOpen(true)}
            >
              <PlusCircle className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <SiteTable />
          </CardContent>
        </Card>
      </CardContent>

      <CreateSiteSheet
        open={isCreateSiteSheetOpen}
        onOpenChange={setIsCreateSiteSheetOpen}
      />
    </Card>
  );
}
