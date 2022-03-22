import {
  FormControl,
  FormDescription,
  FormField as ShadcnFormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import React from "react";
import {
  type ControllerRenderProps,
  type FieldValues,
  useFormContext,
} from "react-hook-form";

type Props = {
  name: string;
  label?: React.ReactNode | (() => React.ReactNode);
  labelPosition?: "beforeControl" | "afterControl";
  className?: string;
  description?: React.ReactNode;
  register: (
    field: ControllerRenderProps<FieldValues, string>,
  ) => React.ReactNode;
};

export const FormField = React.memo((props: Props) => {
  const { control } = useFormContext();

  const { labelPosition = "beforeControl" } = props;

  const label = React.useMemo(() => {
    if (typeof props.label === "function") {
      return props.label();
    }

    return props.label;
  }, [props.label]);

  return (
    <ShadcnFormField
      control={control}
      name={props.name}
      render={({ field }) => {
        return (
          <FormItem className={props.className}>
            {labelPosition === "beforeControl" && label && (
              <FormLabel className={"w-full"}>{label}</FormLabel>
            )}

            <FormControl>{props.register(field)}</FormControl>

            {labelPosition === "afterControl" && label && (
              <FormLabel className="w-full">{label}</FormLabel>
            )}

            <FormMessage />

            {props.description && (
              <FormDescription>{props.description}</FormDescription>
            )}
          </FormItem>
        );
      }}
    />
  );
});
