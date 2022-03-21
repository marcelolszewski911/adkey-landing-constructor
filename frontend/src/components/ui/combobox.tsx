import * as React from "react";

import { Primitive } from "@radix-ui/react-primitive";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type PrimitiveButtonProps = React.ComponentPropsWithoutRef<
  typeof Primitive.button
>;

const ComboBoxInput = CommandInput;

const ComboBoxList = CommandList;

const ComboBoxEmpty = CommandEmpty;

const ComboBoxGroup = CommandGroup;

type ComboBoxContext = {
  open?: boolean;
  setOpen?: (open: boolean) => void;
  singleSelect?: boolean;
  value?: Set<string>;
  onValueChange?: (value: Set<string>) => void;
};

const ComboBoxContext = React.createContext<ComboBoxContext>({});

const useComboBoxContext = () => {
  const context = React.useContext(ComboBoxContext);

  if (!context) {
    throw new Error(
      "ComboBox components cannot be rendered outside the ComboBox Context",
    );
  }

  return context;
};

type ComboBoxProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  singleSelect?: boolean;
  value?: Set<string>;
  defaultValue?: Set<string>;
  onValueChange?: (value: Set<string>) => void;
};

function ComboBox(
  props: React.PropsWithChildren<
    ComboBoxProps & React.ComponentPropsWithoutRef<typeof Popover>
  >,
) {
  const [open, setOpen] = React.useState(props.open ?? props.defaultOpen);

  const isControlled = React.useMemo(
    () => props.value !== undefined,
    [props.value],
  );

  const [value, setValue] = React.useState(
    props.defaultValue ?? new Set<string>(),
  );

  const ComboBox = Popover;

  return (
    <ComboBoxContext.Provider
      value={{
        value: isControlled ? props.value : value,
        onValueChange: isControlled ? props.onValueChange : setValue,
        open,
        setOpen,
        singleSelect: props.singleSelect,
      }}
    >
      <ComboBox
        {...props}
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          props.onOpenChange?.(o);
        }}
      >
        {props.children}
      </ComboBox>
    </ComboBoxContext.Provider>
  );
}

function ComboBoxTrigger(
  props: PrimitiveButtonProps & React.RefAttributes<HTMLButtonElement>,
) {
  const ComboBoxTrigger = PopoverTrigger;

  return <ComboBoxTrigger {...props} />;
}

function ComboBoxContent(
  props: React.ComponentPropsWithoutRef<typeof PopoverContent>,
) {
  const ComboBoxContent = PopoverContent;

  return (
    <ComboBoxContent
      {...props}
      className={cn(
        "max-h-[var(--radix-popover-available-height)] w-[var(--radix-popover-trigger-width)] p-0",
        props.className,
      )}
    >
      <Command>{props.children}</Command>
    </ComboBoxContent>
  );
}

const ComboBoxItem = React.forwardRef<
  React.ElementRef<typeof CommandItem>,
  React.ComponentPropsWithoutRef<typeof CommandItem> & {
    notSelectable?: boolean;
  }
>((props, ref) => {
  const { value, onValueChange, singleSelect, setOpen } = useComboBoxContext();

  const [selected, setSelected] = React.useState(
    value?.has(props.value ?? "") ?? false,
  );

  const handleSelect = React.useCallback(
    (currentValue: string) => {
      props.onSelect?.(currentValue);

      if (props.notSelectable) return;

      if (singleSelect) {
        setOpen?.(false);

        if (value?.has(currentValue)) {
          return onValueChange?.(new Set());
        }

        return onValueChange?.(new Set([currentValue]));
      }

      value?.has(currentValue)
        ? value?.delete(currentValue)
        : value?.add(currentValue);

      onValueChange?.(new Set(value));

      setSelected(value?.has(currentValue) ?? false);
    },
    [onValueChange, value, setSelected, setOpen, props.onSelect],
  );

  return (
    <CommandItem onSelect={handleSelect} {...props} ref={ref}>
      {props.children}

      <Check
        className={cn(
          "ml-auto h-4 w-4",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </CommandItem>
  );
});

export {
  ComboBox,
  ComboBoxTrigger,
  ComboBoxContent,
  ComboBoxInput,
  ComboBoxList,
  ComboBoxEmpty,
  ComboBoxGroup,
  ComboBoxItem,
};
