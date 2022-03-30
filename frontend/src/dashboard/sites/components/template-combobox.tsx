import { Template, TemplateIndexQueryParams } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { templateQueries } from "@/dashboard/templates/queries";
import { cn } from "@/lib/utils";
import { ChevronsUpDown } from "lucide-react";
import React from "react";

type Props = {
  defaultValue?: Template[];
  onChange?: (value: Template[]) => void;
  singleValue?: boolean;
  status?: Exclude<TemplateIndexQueryParams, undefined>["status"];
  isInvalid?: boolean;
};

export const TemplateCombobox = (props: Props) => {
  const [selected, setSelected] = React.useState<Template[]>(
    props.defaultValue ?? [],
  );

  const templatesQuery = templateQueries.useTemplatesQuery({
    status: props.status ?? "all",
    per_page: 1000,
  });

  const handleValueChange = (value: Set<string>) => {
    const ids = Array.from(value);

    const newSelection =
      templatesQuery.data?.data?.filter((template) =>
        ids.includes(String(template.id)),
      ) ?? [];

    setSelected(newSelection);

    props.onChange?.(newSelection);
  };

  return (
    <ComboBox
      modal={true}
      value={new Set(selected.map((template) => String(template.id)))}
      singleSelect={props.singleValue}
      onValueChange={handleValueChange}
    >
      <ComboBoxTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn(
            "flex h-auto min-h-10 w-full flex-wrap justify-start px-3",
            selected.length === 0 && "text-muted-foreground",
          )}
          aria-invalid={props.isInvalid}
        >
          {selected.map((template) => (
            <Badge key={template.id}>{template.name}</Badge>
          ))}

          {selected.length === 0 && "Выберите шаблоны"}
          <ChevronsUpDown className="ml-auto opacity-50" />
        </Button>
      </ComboBoxTrigger>

      <ComboBoxContent>
        <ComboBoxInput placeholder="Поиск шаблонов..." />

        <ComboBoxList>
          <ComboBoxEmpty>Шаблон не найден</ComboBoxEmpty>
          <ComboBoxGroup>
            {templatesQuery.data?.data?.map((template) => (
              <ComboBoxItem
                key={template.id}
                value={String(template.id)}
                keywords={[template.name]}
              >
                {template.name}
              </ComboBoxItem>
            ))}
          </ComboBoxGroup>
        </ComboBoxList>
      </ComboBoxContent>
    </ComboBox>
  );
};
