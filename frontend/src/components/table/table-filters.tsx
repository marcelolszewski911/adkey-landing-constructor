import { type PropsWithChildren } from "react";
import { Button } from "@/components/ui/button";
import { ListFilter } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { AlertTitle } from "../ui/alert";
import { Separator } from "../ui/separator";

export const TableFilters = (props: PropsWithChildren) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="relative shrink-0">
          <ListFilter />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <AlertTitle className="text-base">Фильтры</AlertTitle>

        <Separator orientation="horizontal" className="mt-2 mb-4" />

        <div className="flex flex-col gap-2">{props.children}</div>
      </PopoverContent>
    </Popover>
  );
};
