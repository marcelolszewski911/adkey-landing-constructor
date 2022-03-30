import { Site } from "@/api/types";
import React from "react";
import {
  Language,
  TemplateConfig,
  TemplateFile,
} from "../components/constructor/types";
import { templateQueries } from "@/dashboard/templates/queries";
import JSZip from "jszip";
import { COMMON_LANGUAGES } from "../components/constructor/language-selector";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ConstructorContextType = {
  site: Site;
  config: TemplateConfig;
  templateFiles: TemplateFile[];
  languages: Language[];
  selectedLanguage: Language | null;
  setSelectedLanguage: (language: Language) => void;
  setLanguages: (languages: Language[]) => void;
  defaultLanguage: Language | undefined;
  setDefaultLanguage: (langCode: string) => void;
};

const ContructorContext = React.createContext<
  ConstructorContextType | undefined
>(undefined);

export const useConstructorContext = () => {
  const context = React.useContext(ContructorContext);

  if (!context) {
    throw new Error(
      "useConstructorContext must be used within a ConstructorProvider",
    );
  }

  return context;
};

type ConstructorProviderProps = React.PropsWithChildren<{
  site: Site;
}>;

export const ConstructorProvider = (props: ConstructorProviderProps) => {
  const { children, site } = props;

  const [templateFiles, setTemplateFiles] = React.useState<TemplateFile[]>([]);
  const [languages, setLanguages] = React.useState<Language[]>([]);
  const [selectedLanguage, setSelectedLanguage] =
    React.useState<Language | null>(null);
  const [showDefaultLanguagePrompt, setShowDefaultLanguagePrompt] =
    React.useState(false);
  const [defaultLanguageCode, setDefaultLanguageCode] = React.useState("en");

  const templateQuery = templateQueries.useTemplateDownloadQuery(
    String(site.template?.id),
  );

  React.useEffect(() => {
    if (!site.data_json) {
      setShowDefaultLanguagePrompt(true);
      return;
    }

    try {
      const data = JSON.parse(site.data_json);

      if (Object.keys(data).length === 0) {
        setShowDefaultLanguagePrompt(true);
        return;
      }

      const langs: Language[] = [];
      let defaultLang: string | null = null;

      if (data.langs) {
        for (const lang of data.langs) {
          langs.push({
            code: lang.code,
            name:
              COMMON_LANGUAGES.find((l) => l.code === lang.code)?.name ||
              lang.name ||
              lang.code,
            isDefault: lang.isDefault || false,
          });

          if (lang.isDefault) {
            defaultLang = lang.code;
          }
        }
      } else {
        for (const [langCode] of Object.entries(data)) {
          if (langCode === "langs") continue;

          langs.push({
            code: langCode,
            name:
              COMMON_LANGUAGES.find((l) => l.code === langCode)?.name ||
              langCode,
            isDefault: false,
          });
        }
      }

      if (langs.length > 0 && !defaultLang) {
        langs[0].isDefault = true;
        defaultLang = langs[0].code;
      }

      setLanguages(langs);

      const defaultLanguage = langs.find((lang) => lang.isDefault) || langs[0];
      setSelectedLanguage(defaultLanguage || null);
    } catch (error) {
      console.error("Error parsing site data:", error);
      setShowDefaultLanguagePrompt(true);
    }
  }, [site.data_json]);

  const loadTemplateFiles = React.useCallback(async () => {
    if (!site.template?.id) return;

    const res = await templateQuery.refetch();

    if (!res.data) return;

    const zip = new JSZip();

    const zipContent = await zip.loadAsync(res.data);

    const files: TemplateFile[] = [];

    for (const [relativePath, zipEntry] of Object.entries(zipContent.files)) {
      if (!zipEntry.dir) {
        if (isTextFile(relativePath)) {
          const content = await zipEntry.async("text");
          files.push({ path: relativePath, content });
        } else {
          const blob = await zipEntry.async("blob");
          const mimeType = relativePath.endsWith(".svg")
            ? "image/svg+xml"
            : blob.type;
          const url = URL.createObjectURL(new Blob([blob], { type: mimeType }));
          files.push({ path: relativePath, content: blob, url });
        }
      }
    }

    setTemplateFiles(files);
  }, [site.template, setTemplateFiles]);

  React.useEffect(() => {
    loadTemplateFiles();
  }, [loadTemplateFiles]);

  const config: TemplateConfig | null = React.useMemo(() => {
    if (!site.template?.config) return null;

    const json: TemplateConfig = JSON.parse(site.template.config);

    return json;
  }, [site.template?.config]);

  const handleDefaultLanguageSelect = () => {
    const langInfo = COMMON_LANGUAGES.find(
      (lang) => lang.code === defaultLanguageCode,
    );

    if (!langInfo) return;

    const defaultLanguage: Language = {
      code: defaultLanguageCode,
      name: langInfo.name,
      isDefault: true,
    };

    setLanguages([defaultLanguage]);
    setSelectedLanguage(defaultLanguage);
    setShowDefaultLanguagePrompt(false);
  };

  const setDefaultLanguage = (langCode: string) => {
    setLanguages((prevLangs) =>
      prevLangs.map((lang) => ({
        ...lang,
        isDefault: lang.code === langCode,
      })),
    );
  };

  const defaultLanguage = React.useMemo(() => {
    return languages.find((lang) => lang.isDefault);
  }, [languages]);

  if (!config) return null;

  return (
    <ContructorContext.Provider
      value={{
        site,
        config,
        templateFiles,
        defaultLanguage,
        languages,
        setLanguages,
        selectedLanguage,
        setSelectedLanguage,
        setDefaultLanguage,
      }}
    >
      {children}

      <Dialog
        open={showDefaultLanguagePrompt}
        onOpenChange={setShowDefaultLanguagePrompt}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Выберите язык по умолчанию</DialogTitle>
            <DialogDescription>
              Пожалуйста, выберите язык по умолчанию для вашего сайта. Вы
              сможете добавить дополнительные языки позже.
            </DialogDescription>
          </DialogHeader>

          <Select
            value={defaultLanguageCode}
            onValueChange={setDefaultLanguageCode}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Выберите язык" />
            </SelectTrigger>
            <SelectContent>
              {COMMON_LANGUAGES.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DialogFooter>
            <Button onClick={handleDefaultLanguageSelect}>Продолжить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ContructorContext.Provider>
  );
};

function isTextFile(path: string): boolean {
  const textExtensions = [
    ".html",
    ".css",
    ".js",
    ".json",
    ".txt",
    ".md",
    ".xml",
  ];
  return textExtensions.some((ext) => path.toLowerCase().endsWith(ext));
}
