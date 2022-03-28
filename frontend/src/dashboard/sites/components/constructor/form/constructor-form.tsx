import { Accordion } from "@/components/ui/accordion";
import { useConstructorContext } from "../../../providers";
import { Card, CardContent } from "@/components/ui/card";
import { Section } from "./section";
import { useFormContext } from "react-hook-form";
import { useEffect } from "react";

interface ConstructorFormProps {
  isActive: boolean;
  onFormChange?: (data: any) => void;
}

export const ConstructorForm = ({
  onFormChange,
  isActive,
}: ConstructorFormProps) => {
  const form = useFormContext();
  const { config, selectedLanguage } = useConstructorContext();

  useEffect(() => {
    const subscription = form.watch((value) => {
      onFormChange?.(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onFormChange]);

  if (!selectedLanguage) return null;

  if (!isActive) return null;

  return (
    <Card className="w-[430px] min-h-full ml-auto shadow-none bg-transparent border-t-transparent border-r-transparent border-b-transparent pb-2 pt-0">
      <CardContent>
        <Accordion
          type="multiple"
          defaultValue={
            config.sections.length > 0 ? [config.sections[0].id] : undefined
          }
        >
          {config.sections.map((section) => (
            <Section
              key={section.id + selectedLanguage.code}
              section={section}
              register={form.register}
              errors={form.formState.errors}
              control={form.control}
            />
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};
