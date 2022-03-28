import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useConstructorContext } from "../../providers";
import { ArrowLeft, Github, Save } from "lucide-react";
import { CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageSelector } from "./language-selector";
import { siteMutations } from "../../queries";

type ConstructorHeaderProps = {
  onSubmit: () => void;
  hasUnsavedChanges?: boolean;
};

export const ConstructorHeader = ({
  onSubmit,
  hasUnsavedChanges,
}: ConstructorHeaderProps) => {
  const { site, languages } = useConstructorContext();

  const navigate = useNavigate();

  const handleSave = () => {
    onSubmit();
  };

  const { mutation: deploySiteMutation } =
    siteMutations.useDeploySiteMutation();

  const handleDeploy = () => {
    deploySiteMutation.mutate({
      params: { path: { id: String(site.id) } },
      body: {
        register_seo: true,
        languages: languages.map((lang) => lang.code),
        site_type: "Betting",
      },
    });
  };

  const handleBack = () => {
    navigate("/dashboard/sites");
  };

  return (
    <CardHeader className="border-b py-2.5! sticky top-0 z-20 bg-background">
      <CardTitle className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <Button
            size={"icon"}
            variant={"ghost"}
            type="button"
            onClick={handleBack}
          >
            <ArrowLeft /> <span className="sr-only">Назад</span>
          </Button>

          <div className="flex items-center gap-2">
            {site.name}
            {hasUnsavedChanges && (
              <span className="text-sm text-muted-foreground">
                (есть несохраненные изменения)
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2 ml-auto">
          <LanguageSelector />

          <Button
            variant={"outline"}
            onClick={() => handleDeploy()}
            type="button"
          >
            <Github className="h-4 w-4" />
            Деплой на GitHub
          </Button>

          <Button onClick={() => handleSave()} type="submit">
            <Save className="h-4 w-4" />
            Сохранить
          </Button>
        </div>
      </CardTitle>
    </CardHeader>
  );
};
