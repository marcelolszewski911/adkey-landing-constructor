"use client";

import { type ChangeEvent, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { debounce } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { type CheckedState } from "@radix-ui/react-checkbox";

export type SearchField<T = string> = {
  displayName: string;
  searchFieldName: T;
};

type Props<T> = {
  availableSearchFields: Array<SearchField<T>>;

  query: string | undefined;
  setQuery: (query: string) => void;

  searchField: T;
  setSearchField: (searchField: T) => void;
};

export const TableSearch = <T,>(props: Props<T>) => {
  const query = props.query;
  const setQuery = props.setQuery;
  const checkedFields = [props.searchField];
  const setSearchFields = props.setSearchField;

  const handleQueryChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setQuery(event.target.value);
    },
    [setQuery],
  );

  const handleCheckedFieldsChange = useCallback(
    (searchFieldName: T) => {
      const index = checkedFields.indexOf(searchFieldName);
      if (index !== -1) {
        checkedFields.splice(index, 1);
      } else {
        checkedFields.push(searchFieldName);
      }

      setSearchFields(searchFieldName);
    },
    [checkedFields, setSearchFields],
  );

  const isInCheckedFields = useCallback(
    (searchFieldName: T) => {
      return checkedFields.includes(searchFieldName);
    },
    [checkedFields],
  );

  return (
    <>
      <Input
        autoFocus={true}
        placeholder={"Поиск.."}
        defaultValue={query ?? ""}
        onChange={debounce(handleQueryChange)}
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="relative shrink-0">
            {props.availableSearchFields.find(
              (searchField) =>
                searchField.searchFieldName === props.searchField,
            )?.displayName ?? String(props.searchField)}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {props.availableSearchFields.map((searchField) => {
            return (
              <DropdownMenuCheckboxItem
                key={String(searchField.searchFieldName)}
                className="capitalize"
                checked={
                  isInCheckedFields(searchField.searchFieldName) as CheckedState
                }
                onCheckedChange={() =>
                  handleCheckedFieldsChange(searchField.searchFieldName)
                }
              >
                {searchField.displayName}
              </DropdownMenuCheckboxItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
