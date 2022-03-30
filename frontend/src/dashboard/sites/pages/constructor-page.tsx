import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/auth/hooks/use-auth";
import { ROLES } from "@/api/const";
import { ConstructorForm, ConstructorHeader } from "../components";
import { siteMutations, siteQueries } from "../queries";
import { useParams, useBlocker } from "react-router-dom";
import { ConstructorProvider, useConstructorContext } from "../providers";
import { Loader } from "@/components/ui/loader";
import { useIsMobile } from "@/hooks/use-mobile";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormProvider, useForm } from "react-hook-form";
import {
  buildLanguageSchema,
  getLanguageDefaultValues,
} from "../components/constructor/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ConstructorPreview } from "../components/constructor/preview/constructor-preview";
import React from "react";
import { COMMON_LANGUAGES } from "../components/constructor/language-selector";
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

type LanguageFormWithPreviewProps = {
  sections: any[];
  isVisible: boolean;
  onSubmit: (data: any) => void;
  defaultData: any;
  onRegisterSubmit: (submitFn: () => Promise<any>) => void;
  onFormStateChange: (isDirty: boolean, state: any) => void;
  onFormMount: (form: any) => void;
};

type MergeableObject = Record<string, any>;

function deepMerge<T extends MergeableObject>(
  generated: T,
  defaultData: Partial<T>,
): T {
  const result = {} as T;

  for (const key in generated) {
    if (Object.prototype.hasOwnProperty.call(generated, key)) {
      const generatedValue = generated[key];
      const defaultDataValue = defaultData[key];

      if (
        Object.prototype.hasOwnProperty.call(defaultData, key) &&
        defaultDataValue !== undefined
      ) {
        if (
          typeof generatedValue === "object" &&
          generatedValue !== null &&
          !Array.isArray(generatedValue) &&
          typeof defaultDataValue === "object" &&
          defaultDataValue !== null &&
          !Array.isArray(defaultDataValue)
        ) {
          result[key] = deepMerge(
            generatedValue as T[typeof key] extends MergeableObject
              ? T[typeof key]
              : MergeableObject,
            defaultDataValue as Partial<
              T[typeof key] extends MergeableObject
                ? T[typeof key]
                : MergeableObject
            >,
          ) as T[typeof key];
        } else {
          result[key] = defaultDataValue as T[typeof key];
        }
      } else {
        result[key] = generatedValue;
      }
    }
  }

  return result;
}

const LanguageFormWithPreview = React.forwardRef<
  HTMLFormElement,
  LanguageFormWithPreviewProps
>(
  (
    {
      defaultData,
      sections,
      isVisible,
      onSubmit,
      onRegisterSubmit,
      onFormStateChange,
      onFormMount,
    },
    _,
  ) => {
    const schema = React.useMemo(
      () => buildLanguageSchema(sections),
      [sections],
    );
    const defaultValues = React.useMemo(() => {
      const generated = getLanguageDefaultValues(sections);

      if (!defaultData) return generated;

      return deepMerge(generated, defaultData);
    }, [sections]);

    const form = useForm({
      resolver: zodResolver(schema),
      defaultValues,
      mode: "onChange",
    });

    React.useEffect(() => {
      onFormMount(form);
    }, [form, onFormMount]);

    const isDirty = form.formState.isDirty;

    const state = form.watch();

    React.useEffect(() => {
      onFormStateChange(isDirty, state);
    }, [isDirty, onFormStateChange, state]);

    React.useEffect(() => {
      const submitFunction = async () => {
        return new Promise((resolve, reject) => {
          form.handleSubmit(
            (data) => {
              onSubmit(data);
              resolve(data);
            },
            (errors) => {
              reject(errors);
            },
          )();
        });
      };

      onRegisterSubmit(submitFunction);
    }, [form.handleSubmit, onSubmit, onRegisterSubmit]);

    return (
      <div style={{ display: isVisible ? "block" : "none" }}>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex">
              <ScrollArea className="shrink-0 flex-1">
                <div className="h-[calc(100dvh-11rem)]">
                  <ConstructorPreview isActive={isVisible} />
                </div>
              </ScrollArea>

              <ScrollArea className="shrink-0">
                <div className="h-[calc(100dvh-10rem)]">
                  <ConstructorForm isActive={isVisible} />
                </div>
              </ScrollArea>
            </div>
          </form>
        </FormProvider>
      </div>
    );
  },
);

export function ConstructorPage() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { siteId } = useParams<{ siteId: string }>();

  const siteQuery = siteQueries.useSiteQuery(siteId ?? "", {
    enabled: !!siteId,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const { isMutating: isDeploying } = siteMutations.useDeploySiteMutation();
  const { isMutating: isSubmitting } = siteMutations.useEditSiteMutation();

  if (!user) return null;
  if (!user.roles.find((role) => role.name === ROLES.user)) return null;
  if (!siteId) return null;
  if (siteQuery.isLoading) return <Loader showLoader={true} />;
  if (!siteQuery.data) return <div>Site not found</div>;
  if (isMobile) {
    return (
      <CardHeader>
        <CardTitle>
          Конструктор поддерживает только десктопные устройства
        </CardTitle>
      </CardHeader>
    );
  }

  return (
    <ConstructorProvider site={siteQuery.data}>
      <Loader
        showLoader={isDeploying > 0 || isSubmitting > 0}
        className="bg-background/50"
      />
      <ContructorPageContent />
    </ConstructorProvider>
  );
}

function ContructorPageContent() {
  const {
    site,
    config,
    languages,
    setLanguages,
    setSelectedLanguage,
    selectedLanguage,
    defaultLanguage,
  } = useConstructorContext();
  const submitHandlers = React.useRef<Record<string, () => Promise<any>>>({});
  const [formData, setFormData] = React.useState<Record<string, any>>(
    site.data_json?.length > 0 ? JSON.parse(site.data_json) : {},
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] =
    React.useState(false);
  const [pendingNavigation, setPendingNavigation] = React.useState<
    string | null
  >(null);
  const formDirtyStates = React.useRef<Record<string, boolean>>({});
  const formStates = React.useRef<Record<string, any>>(formData);
  const formRefs = React.useRef<Record<string, any>>({});

  const blocker = useBlocker(hasUnsavedChanges);

  React.useEffect(() => {
    if (blocker.state === "blocked") {
      setPendingNavigation(blocker.location.pathname);
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker.state, blocker.location]);

  React.useEffect(() => {
    if (languages.length === 0) {
      const defaultLanguage =
        COMMON_LANGUAGES.find((l) => l.code === "en") || COMMON_LANGUAGES[0];
      setLanguages([...languages, { ...defaultLanguage, isDefault: true }]);
      setSelectedLanguage({ ...defaultLanguage, isDefault: true });
    }
  }, [languages]);

  const handleFormStateChange = React.useCallback(
    (langCode: string, isDirty: boolean, state: any) => {
      formDirtyStates.current[langCode] = isDirty;
      formStates.current[langCode] = state;
      const hasAnyDirtyForm = Object.values(formDirtyStates.current).some(
        (isDirty) => isDirty,
      );
      setHasUnsavedChanges(hasAnyDirtyForm);
    },
    [],
  );

  const handleFormSubmit = React.useCallback((langCode: string, data: any) => {
    setFormData((prev) => ({
      ...prev,
      [langCode]: data,
    }));
  }, []);

  const handleBeforeUnload = React.useCallback(
    (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    },
    [hasUnsavedChanges],
  );

  React.useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [handleBeforeUnload]);

  const handleConfirmNavigation = React.useCallback(() => {
    if (pendingNavigation) {
      blocker.proceed?.();
    }
    setShowUnsavedChangesDialog(false);
    setPendingNavigation(null);
  }, [pendingNavigation, blocker]);

  const handleCancelNavigation = React.useCallback(() => {
    blocker.reset?.();
    setShowUnsavedChangesDialog(false);
    setPendingNavigation(null);
  }, [blocker]);

  const registerSubmitHandler = React.useCallback(
    (langCode: string, submitFn: () => Promise<any>) => {
      submitHandlers.current[langCode] = submitFn;
    },
    [],
  );

  const { mutation: editSiteMutation } = siteMutations.useEditSiteMutation();

  const handleFormMount = React.useCallback((langCode: string, form: any) => {
    formRefs.current[langCode] = form;
  }, []);

  const handleSubmit = async () => {
    try {
      const submissionPromises = languages.map(async (lang) => {
        const submitHandler = submitHandlers.current[lang.code];
        if (submitHandler) {
          try {
            const data = await submitHandler();
            return { language: lang.code, data };
          } catch (errors) {
            return { language: lang.code, errors };
          }
        }
        return null;
      });

      const results = await Promise.all(submissionPromises);

      const errorsByLanguage: Record<string, any> = {};
      const dataByLanguage: Record<string, any> = {};
      let hasErrors = false;

      results.forEach((result) => {
        if (result && result.errors) {
          hasErrors = true;
          errorsByLanguage[result.language] = result.errors;
        } else if (result && result.data) {
          dataByLanguage[result.language] = result.data;
        }
      });

      if (hasErrors) {
        console.error(
          "Validation errors in one or more forms:",
          errorsByLanguage,
        );

        const firstLanguageWithError = Object.keys(errorsByLanguage)[0];
        if (firstLanguageWithError) {
          const errorLanguage = languages.find(
            (lang) => lang.code === firstLanguageWithError,
          );
          if (errorLanguage) {
            setSelectedLanguage(errorLanguage);
          }
        }
      } else {
        const dataToSave = { ...dataByLanguage };

        dataToSave.langs = languages.map((lang) => ({
          code: lang.code,
          name: lang.name,
          isDefault: lang.isDefault,
        }));

        await editSiteMutation.mutateAsync({
          params: { path: { id: String(site.id) } },
          body: {
            ...site,
            tags: site.tags?.map((tag) => tag.id),
            data_json: JSON.stringify(dataToSave),
          },
        });

        Object.values(formRefs.current).forEach((form) => {
          form.reset(form.getValues());
        });
        setHasUnsavedChanges(false);
        formDirtyStates.current = {};
      }
    } catch (error) {
      console.error("Unexpected error during submission:", error);
    }
  };

  if (!selectedLanguage) return null;

  return (
    <Card className="border-none shadow-none bg-transparent pt-2 pb-0 gap-0">
      <ConstructorHeader
        onSubmit={handleSubmit}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      <CardContent className="px-0">
        {languages.map((lang) => (
          <LanguageFormWithPreview
            key={lang.code}
            defaultData={
              formData[lang.code] ||
              (defaultLanguage
                ? formStates.current[defaultLanguage.code]
                : undefined)
            }
            sections={config.sections}
            isVisible={lang.code === selectedLanguage.code}
            onSubmit={(data) => handleFormSubmit(lang.code, data)}
            onRegisterSubmit={(submitFn) =>
              registerSubmitHandler(lang.code, submitFn)
            }
            onFormStateChange={(isDirty, state) =>
              handleFormStateChange(lang.code, isDirty, state)
            }
            onFormMount={(form) => handleFormMount(lang.code, form)}
          />
        ))}
      </CardContent>

      <AlertDialog
        open={showUnsavedChangesDialog}
        onOpenChange={setShowUnsavedChangesDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Есть несохраненные изменения</AlertDialogTitle>
            <AlertDialogDescription>
              У вас есть несохраненные изменения. Вы уверены, что хотите
              покинуть страницу? Все несохраненные изменения будут потеряны.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelNavigation}>
              Отменить
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmNavigation}>
              Покинуть страницу
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
