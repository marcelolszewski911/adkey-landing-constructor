import { Button } from "@/components/ui/button";
import { ChevronsUpDown, Plus, Trash2 } from "lucide-react";
import { Language } from "./types";
import { useConstructorContext } from "../../providers";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  ComboBox,
  ComboBoxContent,
  ComboBoxEmpty,
  ComboBoxGroup,
  ComboBoxInput,
  ComboBoxItem,
  ComboBoxList,
  ComboBoxTrigger,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

export const COMMON_LANGUAGES = [
  { code: "en", name: "Английский" },
  { code: "es", name: "Испанский" },
  { code: "fr", name: "Французский" },
  { code: "de", name: "Немецкий" },
  { code: "it", name: "Итальянский" },
  { code: "pt", name: "Португальский" },
  { code: "ru", name: "Русский" },
  { code: "zh", name: "Китайский" },
  { code: "ja", name: "Японский" },
  { code: "ko", name: "Корейский" },
  { code: "ar", name: "Арабский" },
  { code: "hi", name: "Хинди" },
  { code: "tr", name: "Турецкий" },
  { code: "nl", name: "Голландский" },
  { code: "pl", name: "Польский" },
  { code: "sv", name: "Шведский" },
  { code: "da", name: "Датский" },
  { code: "fi", name: "Финский" },
  { code: "no", name: "Норвежский" },
  { code: "cs", name: "Чешский" },
  { code: "el", name: "Греческий" },
  { code: "he", name: "Иврит" },
  { code: "hu", name: "Венгерский" },
  { code: "id", name: "Индонезийский" },
  { code: "ms", name: "Малайский" },
  { code: "ro", name: "Румынский" },
  { code: "sk", name: "Словацкий" },
  { code: "th", name: "Тайский" },
  { code: "uk", name: "Украинский" },
  { code: "vi", name: "Вьетнамский" },
].sort((a, b) => a.name.localeCompare(b.name));

export const LanguageSelector = () => {
  const { setLanguages, languages, setSelectedLanguage, selectedLanguage } =
    useConstructorContext();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [customLanguage, setCustomLanguage] = useState({ code: "", name: "" });
  const [languageToRemove, setLanguageToRemove] = useState<Language | null>(
    null,
  );
  const [makeDefault, setMakeDefault] = useState(false);

  const handleAddLanguage = (langCode: string) => {
    const lang = COMMON_LANGUAGES.find((l) => l.code === langCode);
    if (!lang) return;

    const newLanguage: Language = {
      code: lang.code,
      name: lang.name,
      isDefault: makeDefault,
    };

    setComboboxValue(newLanguage);

    // If making this language default, update all others
    if (makeDefault) {
      const updatedLanguages = languages.map((lang) => ({
        ...lang,
        isDefault: false,
      }));
      setLanguages([...updatedLanguages, newLanguage]);
    } else {
      setLanguages([...languages, newLanguage]);
    }

    setIsAddDialogOpen(false);
    setSelectedLanguage(newLanguage);
    setMakeDefault(false);
  };

  const handleAddCustomLanguage = () => {
    if (!customLanguage.code || !customLanguage.name) return;

    const newLanguage: Language = {
      code: customLanguage.code,
      name: customLanguage.name,
      isDefault: makeDefault,
    };

    // If making this language default, update all others
    if (makeDefault) {
      const updatedLanguages = languages.map((lang) => ({
        ...lang,
        isDefault: false,
      }));
      setLanguages([...updatedLanguages, newLanguage]);
    } else {
      setLanguages([...languages, newLanguage]);
    }

    setIsAddDialogOpen(false);
    setSelectedLanguage(newLanguage);
    setCustomLanguage({ code: "", name: "" });
    setMakeDefault(false);
  };

  const handleLanguageChange = (langCode: string) => {
    const lang = languages.find((l) => l.code === langCode);
    if (!lang) return;

    setSelectedLanguage(lang);
  };

  const handleRemoveLanguage = () => {
    if (!languageToRemove) return;

    if (languages.length <= 1) return;

    const updatedLanguages = languages.filter(
      (lang) => lang.code !== languageToRemove.code,
    );

    if (selectedLanguage?.code === languageToRemove.code) {
      setSelectedLanguage(updatedLanguages[0]);
    }

    if (languageToRemove.isDefault && updatedLanguages.length > 0) {
      updatedLanguages[0].isDefault = true;
    }

    setLanguages(updatedLanguages);
    setLanguageToRemove(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) {
      setMakeDefault(false);
    }
  };

  const [comboboxValue, setComboboxValue] = useState<Language>();

  return (
    <div className="flex items-center justify-between">
      <Select
        value={
          selectedLanguage?.code ||
          languages.find((lang) => lang.isDefault)?.code
        }
        onValueChange={handleLanguageChange}
      >
        <SelectTrigger>
          <SelectValue placeholder="Выберите язык" />
        </SelectTrigger>
        <SelectContent>
          {languages
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((lang) => (
              <SelectItem
                key={lang.code}
                value={lang.code}
                className="flex items-center justify-between"
              >
                <span>{lang.name}</span>
              </SelectItem>
            ))}
        </SelectContent>
      </Select>

      <div className="flex">
        <div className="flex">
          {languages.length > 1 && selectedLanguage && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="mr-1 border-l-0"
              onClick={() => setLanguageToRemove(selectedLanguage)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}

          <Dialog open={isAddDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon" type="button">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Добавить язык</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="common" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="common">Общие языки</TabsTrigger>
                  <TabsTrigger value="custom">Пользовательский</TabsTrigger>
                </TabsList>
                <TabsContent value="common" className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="language">Выберите язык</Label>

                    <ComboBox
                      modal={true}
                      singleSelect
                      value={new Set(selectedLanguage?.code ?? [])}
                      onValueChange={(value) => {
                        const lang = value.values().next().value;

                        if (!lang) return setComboboxValue(undefined);

                        handleAddLanguage(lang);
                      }}
                    >
                      <ComboBoxTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "flex h-auto min-h-10 w-full flex-wrap justify-start px-3",
                            !selectedLanguage && "text-muted-foreground",
                          )}
                        >
                          {comboboxValue ? comboboxValue.name : "Выберите язык"}
                          <ChevronsUpDown className="ml-auto opacity-50" />
                        </Button>
                      </ComboBoxTrigger>
                      <ComboBoxContent>
                        <ComboBoxInput placeholder="Поиск языков..." />
                        <ComboBoxList>
                          <ComboBoxEmpty className="flex flex-col gap-4 pt-4 text-center text-sm">
                            Язык не найден
                          </ComboBoxEmpty>

                          <ComboBoxGroup>
                            {COMMON_LANGUAGES.filter(
                              (lang) =>
                                !languages.some((l) => l.code === lang.code),
                            ).map((language) => (
                              <ComboBoxItem
                                key={language.code}
                                value={language.code}
                                keywords={[language.name]}
                              >
                                {language.name}
                              </ComboBoxItem>
                            ))}
                          </ComboBoxGroup>
                        </ComboBoxList>
                      </ComboBoxContent>
                    </ComboBox>

                    <div className="flex items-center space-x-2 mt-2">
                      <Checkbox
                        id="make-default-common"
                        checked={makeDefault}
                        onCheckedChange={(checked) => setMakeDefault(!!checked)}
                      />
                      <label
                        htmlFor="make-default-common"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Сделать языком по умолчанию
                      </label>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="custom" className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="custom-code">Код языка (ISO 639-1)</Label>
                    <Input
                      id="custom-code"
                      placeholder="например: en, fr, de"
                      value={customLanguage.code}
                      onChange={(e) =>
                        setCustomLanguage((prev) => ({
                          ...prev,
                          code: e.target.value,
                        }))
                      }
                    />
                    <Label htmlFor="custom-name">Название языка</Label>
                    <Input
                      id="custom-name"
                      placeholder="например: Английский"
                      value={customLanguage.name}
                      onChange={(e) =>
                        setCustomLanguage((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                    />

                    <div className="flex items-center space-x-2 mt-2">
                      <Checkbox
                        id="make-default-custom"
                        checked={makeDefault}
                        onCheckedChange={(checked) => setMakeDefault(!!checked)}
                      />
                      <label
                        htmlFor="make-default-custom"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Сделать языком по умолчанию
                      </label>
                    </div>

                    <Button
                      onClick={handleAddCustomLanguage}
                      className="mt-2"
                      type="button"
                    >
                      Добавить
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>

        <AlertDialog
          open={!!languageToRemove}
          onOpenChange={(open) => !open && setLanguageToRemove(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Удаление языка</AlertDialogTitle>
              <AlertDialogDescription>
                Вы уверены, что хотите удалить язык "{languageToRemove?.name}"?
                Это действие нельзя отменить, и все данные для этого языка будут
                потеряны.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Отмена</AlertDialogCancel>
              <AlertDialogAction onClick={handleRemoveLanguage}>
                Удалить
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
