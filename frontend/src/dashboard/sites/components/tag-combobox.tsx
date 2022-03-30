import { Tag } from "@/api/types";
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
import { tagMutations, tagQueries } from "@/dashboard/tags/queries";
import { cn } from "@/lib/utils";
import { ChevronsUpDown, Loader2, PlusCircle } from "lucide-react";
import React from "react";

type Props = {
  defaultValue?: Tag[];
  onChange?: (value: Tag[]) => void;
  allowCreate?: boolean;
  isInvalid?: boolean;
};

export const TagCombobox = (props: Props) => {
  const [comboboxInputValue, setComboboxInputValue] = React.useState("");
  const [selected, setSelected] = React.useState<Tag[]>(
    props.defaultValue ?? [],
  );

  const tagsQuery = tagQueries.useTagsQuery({
    per_page: 1000,
  });

  const { mutation: createTagMutation } = tagMutations.useCreateTagMutation();

  const handleValueChange = (value: Set<string>) => {
    const ids = Array.from(value);

    const newSelection =
      tagsQuery.data?.data?.filter((tag) => ids.includes(String(tag.id))) ?? [];

    setSelected(newSelection);

    props.onChange?.(newSelection);
  };

  return (
    <ComboBox
      modal={true}
      value={new Set(selected.map((tag) => String(tag.id)))}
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
          {selected.map((tag) => (
            <Badge key={tag.id}>{tag.name}</Badge>
          ))}

          {selected.length === 0 && "Выберите теги"}
          <ChevronsUpDown className="ml-auto opacity-50" />
        </Button>
      </ComboBoxTrigger>

      <ComboBoxContent>
        <ComboBoxInput
          value={comboboxInputValue}
          onValueChange={setComboboxInputValue}
          placeholder="Поиск тегов..."
        />

        <ComboBoxList>
          <ComboBoxEmpty className="flex flex-col gap-4 pt-4 text-center text-sm">
            Тег не найден
          </ComboBoxEmpty>

          <ComboBoxGroup>
            {tagsQuery.data?.data?.map((tag) => (
              <ComboBoxItem
                disabled={createTagMutation.isPending}
                key={tag.id}
                value={String(tag.id)}
                keywords={[tag.name]}
              >
                {tag.name}
              </ComboBoxItem>
            ))}
          </ComboBoxGroup>

          {comboboxInputValue &&
            !tagsQuery.data?.data.find(
              (tag) => tag.name === comboboxInputValue,
            ) && (
              <ComboBoxItem
                disabled={createTagMutation.isPending}
                notSelectable
                value={comboboxInputValue}
                onSelect={() =>
                  createTagMutation.mutate({
                    body: { name: comboboxInputValue },
                  })
                }
              >
                {createTagMutation.isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <PlusCircle />
                )}
                Добавить тег "{comboboxInputValue.trim()}"{" "}
              </ComboBoxItem>
            )}
        </ComboBoxList>
      </ComboBoxContent>
    </ComboBox>
  );
};
