"use client";

import * as React from "react";
import { useState } from "react";
import { Upload, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  ComboBox,
  ComboBoxTrigger,
  ComboBoxContent,
  ComboBoxInput,
  ComboBoxList,
  ComboBoxEmpty,
  ComboBoxGroup,
  ComboBoxItem,
} from "@/components/ui/combobox";
import {
  fontMutations,
  fontQueries,
  fontQueryKeys,
} from "@/dashboard/fonts/queries";
import { FontOption } from "../types";
import { useQueryClient } from "@tanstack/react-query";

interface FontComboboxProps {
  fonts: FontOption[];
  onFontChange?: (option?: FontOption) => void;
  className?: string;
  placeholder?: string;
  hasError?: boolean;
  uploadEndpoint?: string;
  value: FontOption;
}

export function FontCombobox({
  fonts: initialFonts,
  onFontChange,
  className,
  placeholder = "Выберите шрифт",
  hasError = false,
  value,
}: FontComboboxProps) {
  const queryClient = useQueryClient();

  const fontsQuery = fontQueries.useFontsQuery({
    per_page: 1000,
    sort_direction: "asc",
  });

  const [fonts, setFonts] = useState<FontOption[]>(initialFonts);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [customFontName, setCustomFontName] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (fontsQuery.data) {
      const newFonts = fontsQuery.data.data.map((font) => ({
        value: `${import.meta.env.VITE_API_URL}/fonts/download/${font.id}`,
        label: font.name,
        isCustom: true,
      }));

      setFonts((prev) => {
        const uniqueFonts = newFonts.filter(
          (font) => !prev.some((f) => f.value === font.value),
        );

        return [...prev, ...uniqueFonts];
      });
    }
  }, [fontsQuery.data]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const selectedFont = fonts.find((font) => font.value === value.value);

  const { mutation: uploadMutation } = fontMutations.useCreateFontMutation();

  const handleFontFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFontFile(files[0]);
    }
  };

  const handleFontFile = async (file: File) => {
    setError(null);

    // Validate file type
    const validFontTypes = [
      "font/ttf",
      "font/otf",
      "font/woff",
      "font/woff2",
      "application/font-woff",
      "application/font-woff2",
      "application/x-font-ttf",
      "application/x-font-otf",
    ];
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    const validExtensions = ["ttf", "otf", "woff", "woff2"];

    if (
      !validFontTypes.includes(file.type) &&
      !validExtensions.includes(fileExtension || "")
    ) {
      setError(
        "Пожалуйста, загрузите корректный файл шрифта (TTF, OTF, WOFF, WOFF2)",
      );
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError("Размер файла превышает лимит 5MB");
      return;
    }

    // Upload the font
    await uploadMutation.mutateAsync({
      body: {
        font_file: file,
        name: customFontName || file.name.split(".")[0],
      },
    });

    queryClient.invalidateQueries({
      queryKey: fontQueryKeys.fetchFontsQueryKey,
    });

    setUploadDialogOpen(false);
    setCustomFontName("");
    setError(null);
  };

  const handleValueChange = (newValue: Set<string>) => {
    const selectedValue = Array.from(newValue)[0];

    if (selectedValue === "upload-custom") {
      setUploadDialogOpen(true);
      return;
    }

    const selectedFont = fonts.find((font) => font.value === selectedValue);

    onFontChange?.(selectedFont);
  };

  return (
    <div className={className}>
      <ComboBox
        singleSelect
        value={new Set([value.value])}
        onValueChange={handleValueChange}
      >
        <ComboBoxTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            className={"w-full justify-between"}
            aria-invalid={hasError}
          >
            {selectedFont ? (
              <span>{selectedFont.label}</span>
            ) : (
              <span>{placeholder}</span>
            )}
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </ComboBoxTrigger>
        <ComboBoxContent>
          <ComboBoxInput placeholder="Поиск шрифтов..." />
          <ComboBoxList>
            <ComboBoxEmpty>Шрифт не найден.</ComboBoxEmpty>
            <ComboBoxGroup>
              {fonts.map((font) => (
                <ComboBoxItem
                  key={font.value}
                  value={font.value}
                  keywords={[font.label]}
                >
                  <span>{font.label}</span>
                </ComboBoxItem>
              ))}
            </ComboBoxGroup>
            <ComboBoxGroup>
              <ComboBoxItem value="upload-custom">
                <Upload className="mr-2 h-4 w-4" />
                Загрузить свой шрифт
              </ComboBoxItem>
            </ComboBoxGroup>
          </ComboBoxList>
        </ComboBoxContent>
      </ComboBox>

      {/* Custom font upload dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Загрузить свой шрифт</DialogTitle>
            <DialogDescription>
              Загрузите файл шрифта (.ttf, .otf, .woff, .woff2)
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="fontName">Название шрифта</Label>
              <Input
                id="fontName"
                value={customFontName}
                onChange={(e) => setCustomFontName(e.target.value)}
                placeholder="Мой шрифт"
                disabled={uploadMutation.isPending}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fontFile">Файл шрифта</Label>
              <Input
                ref={fileInputRef}
                type="file"
                id="fontFile"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={handleFontFileChange}
                disabled={uploadMutation.isPending}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setUploadDialogOpen(false);
                setError(null);
                setCustomFontName("");
              }}
              disabled={uploadMutation.isPending}
            >
              Отмена
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
