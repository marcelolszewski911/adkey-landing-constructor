import { Button } from "@/components/ui/button";
import { FileImage, Loader2, Settings, X } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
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
import { imageMutations } from "@/dashboard/images/queries";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type ImageUploaderProps = {
  onImageChange?: (url: string) => void;
  defaultImageUrl?: string;
  hasError?: boolean;
  compression?: number;
  setCompression?: (value: number) => void;
};

export function ImageUploader({
  onImageChange,
  defaultImageUrl,
  hasError = false,
  compression = 0.5,
  setCompression = () => { },
}: ImageUploaderProps) {
  const MAX_SIZE_MB = 5;

  const [imageUrl, setImageUrl] = React.useState<string | null>(
    defaultImageUrl || null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);
  const [showReplaceConfirm, setShowReplaceConfirm] = React.useState(false);
  const [showCompressionDialog, setShowCompressionDialog] =
    React.useState(false);
  const [tempCompression, setTempCompression] = React.useState(0.5);
  const [isDragging, setIsDragging] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { mutation: uploadMutation } = imageMutations.useCreateImageMutation();

  React.useEffect(() => {
    return () => {
      if (imageUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  const validateFile = (file: File): string | null => {
    const allowedImageMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/svg+xml",
      "image/webp",
      "image/x-icon", // For .ico files
    ];

    if (!allowedImageMimeTypes.includes(file.type)) {
      return "Пожалуйста, загрузите файл изображения в поддерживаемом формате (JPEG, PNG, JPG, SVG, WebP, ICO)";
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `Размер файла превышает лимит ${MAX_SIZE_MB}MB`;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `Размер файла превышает лимит ${MAX_SIZE_MB}MB`;
    }

    return null;
  };

  const processFile = React.useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);

      const objectUrl = URL.createObjectURL(file);
      setImageUrl(objectUrl);

      uploadMutation.mutate(
        {
          body: {
            name: file.name,
            image: file,
            compression: compression,
          },
        },
        {
          onSuccess(data) {
            if (data.status !== 200) return;
            const url = `${import.meta.env.VITE_API_URL}/images/download/${data.data.id}`;
            setImageUrl(url);
            onImageChange?.(url);
          },
        },
      );
    },
    [uploadMutation, compression, setImageUrl, onImageChange],
  );

  const handleFiles = React.useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (imageUrl) {
        setPendingFile(file);
        setShowReplaceConfirm(true);
      } else {
        processFile(file);
      }
    },
    [imageUrl, processFile],
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const removeImage = () => {
    setImageUrl(null);
    onImageChange?.("");
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const confirmReplace = () => {
    if (pendingFile) {
      processFile(pendingFile);
    }
    setPendingFile(null);
    setShowReplaceConfirm(false);
  };

  const cancelReplace = () => {
    setPendingFile(null);
    setShowReplaceConfirm(false);
  };

  const openCompressionDialog = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempCompression(compression);
    setShowCompressionDialog(true);
  };

  const saveCompressionSettings = () => {
    setCompression(tempCompression);
    setShowCompressionDialog(false);
  };

  const cancelCompressionSettings = () => {
    setTempCompression(compression);
    setShowCompressionDialog(false);
  };

  const getCompressionLabel = (value: number) => {
    if (value >= 0.9) return "Максимальное качество";
    if (value >= 0.7) return "Высокое качество";
    if (value >= 0.5) return "Среднее качество";
    if (value >= 0.3) return "Низкое качество";
    return "Минимальное качество";
  };

  return (
    <>
      <div
        className={cn(
          "relative flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-2 cursor-pointer [aspect-ratio:16/9] transition-colors",
          {
            "border-primary bg-primary/5": isDragging,
            "border-muted-foreground/25": !isDragging,
            "border-destructive": error || hasError,
          },
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileInputChange}
        />

        {imageUrl ? (
          <div className="relative w-full h-full overflow-hidden rounded-lg">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="absolute top-0 right-0 z-10 mt-1 mr-0.5 dark:bg-secondary dark:hover:bg-secondary/80 dark:border-input size-7"
              onClick={(e) => {
                e.stopPropagation();
                removeImage();
              }}
            >
              <X className="h-4 w-4" />
            </Button>

            <img
              src={imageUrl}
              alt="Uploaded image"
              className="absolute inset-0 w-full h-full object-contain z-0 pointer-events-none"
            />
          </div>
        ) : (
          <>
            <FileImage className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground text-center">
              Перетащите изображение сюда или нажмите, чтобы выбрать
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Поддерживаемые форматы: JPEG, JPG, PNG, SVG, WebP, ICO
            </p>
            <p className="text-xs text-muted-foreground">
              Максимальный размер: {MAX_SIZE_MB}MB
            </p>
          </>
        )}

        {uploadMutation.isPending && (
          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-lg">
            <Loader2 className="h-8 w-8 text-primary mb-2 animate-spin" />
            <p className="text-sm font-medium">Загружаем...</p>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive mt-2">{error}</p>}

      <AlertDialog
        open={showReplaceConfirm}
        onOpenChange={setShowReplaceConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Заменить текущее изображение?</AlertDialogTitle>
            <AlertDialogDescription>
              У вас уже загружено изображение. Заменить его новым?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelReplace}>
              Отмена
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmReplace}>
              Заменить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">
          Качество: {getCompressionLabel(compression)} (
          {Math.round(compression * 100)}%)
        </span>
        <Dialog
          open={showCompressionDialog}
          onOpenChange={setShowCompressionDialog}
        >
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={openCompressionDialog}
              type="button"
            >
              <Settings className="h-4 w-4 mr-2" />
              Настройки
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Настройки сжатия изображения</DialogTitle>
              <DialogDescription>
                Выберите уровень сжатия. Более высокое качество = больший размер
                файла.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="compression">
                    Качество: {getCompressionLabel(tempCompression)} (
                    {Math.round(tempCompression * 100)}%)
                  </Label>
                  <Slider
                    id="compression"
                    min={0.1}
                    max={1}
                    step={0.1}
                    value={[tempCompression]}
                    onValueChange={(value) => setTempCompression(value[0])}
                    className="w-full"
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Меньший размер</span>
                  <span>Лучшее качество</span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={cancelCompressionSettings}
                type="button"
              >
                Отмена
              </Button>
              <Button onClick={saveCompressionSettings} type="button">
                Сохранить
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
