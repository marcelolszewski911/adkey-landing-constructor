import { useForm, useFormContext } from "react-hook-form";
import { SectionConfig } from "../types";
import get from "lodash.get";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { FieldRenderer } from "./field-renderer";
import { Settings } from "lucide-react";

type SectionProps = {
  section: SectionConfig;

  register: ReturnType<typeof useForm>["register"];
  control: ReturnType<typeof useForm>["control"];
  errors: ReturnType<typeof useForm>["formState"]["errors"] | undefined;
};

export const Section = (props: SectionProps) => {
  const form = useFormContext();

  const errors = get(form.formState.errors, `${props.section.id}`);

  return (
    <AccordionItem value={props.section.id} className="relative">
      <AccordionTrigger className="py-3">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-2">
            <div className="bg-muted rounded-lg p-1.5 shrink-0">
              <Settings className="h-3.5 w-3.5" />
            </div>

            <span className="group-hover:underline flex items-center">
              {props.section.name}

              {errors && (
                <Badge
                  variant="destructive"
                  className="ml-2 rounded-full text-transparent w-2 h-2 p-0"
                ></Badge>
              )}
            </span>
          </div>

          {props.section.description && (
            <span className="text-muted-foreground text-sm">
              {props.section.description}
            </span>
          )}
        </div>
      </AccordionTrigger>

      <AccordionContent>
        <div className="grid gap-4 py-2">
          {props.section.fields.map((field) => (
            <FieldRenderer
              key={field.id}
              field={field}
              path={`${props.section.id}`}
              register={props.register}
              control={props.control}
              errors={props.errors}
            />
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};
