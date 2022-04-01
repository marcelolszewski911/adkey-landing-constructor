import * as React from "react";
import {
  type ColumnDef,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Table } from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { TableColumns } from "@/components/table/table-columns";
import { TableHeading } from "@/components/table/table-heading";
import { TableContent } from "@/components/table/table-content";
import { type SearchField, TableSearch } from "@/components/table/table-search";
import { TableProvider, useTableContext } from "@/components/table/table-store";
import { AnimatePresence } from "framer-motion";
import { TableSortButton } from "@/components/table/table-sort-button";
import { Template } from "@/api/types";
import { Loader } from "@/components/ui/loader";
import { TablePagination } from "@/components/table/table-pagination";
import { TableFilters } from "@/components/table/table-filters";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TemplateTableActions } from "./template-table-actions";
import { templateMutations, templateQueries } from "../queries";
import { type TemplateFiltersValues, templateStores } from "../stores";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { DateRange } from "react-day-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";

export type ColumnDefWithDisplayName<T> = ColumnDef<T> & {
  displayName: string;
};

export const columns: ColumnDefWithDisplayName<Template>[] = [
  {
    id: "id",
    accessorKey: "id",
    displayName: "ID",
    header: ({ column }) => (
      <TableSortButton column={column}>ID</TableSortButton>
    ),
    cell: ({ row }) => {
      return <div className="lowercase">{row.original.id}</div>;
    },
  },
  {
    id: "name",
    accessorKey: "name",
    displayName: "Название",
    header: ({ column }) => (
      <TableSortButton column={column}>Название</TableSortButton>
    ),
    cell: ({ row }) => <div>{row.original.name}</div>,
  },
  {
    id: "description",
    accessorKey: "description",
    displayName: "Описание",
    header: ({ column }) => (
      <TableSortButton column={column}>Описание</TableSortButton>
    ),
    cell: ({ row }) => <div>{row.original.description}</div>,
  },
  {
    id: "created_at",
    accessorKey: "created_at",
    displayName: "Дата создания",
    header: ({ column }) => (
      <TableSortButton column={column}>Дата создания</TableSortButton>
    ),
    cell: ({ row }) => (
      <span>
        {row.original.created_at
          ? new Date(row.original.created_at).toLocaleString()
          : "-"}
      </span>
    ),
  },
  {
    id: "deleted_at",
    accessorKey: "is_deleted",
    displayName: "Статус",
    header: ({ column }) => (
      <TableSortButton column={column}>Статус</TableSortButton>
    ),
    cell: ({ row }) => {
      return row.original.is_deleted ? (
        <Badge variant="destructive" key={row.original.id}>
          Удалено
        </Badge>
      ) : (
        <Badge variant="default" key={row.original.id}>
          Активно
        </Badge>
      );
    },
  },
  {
    id: "sites_count",
    accessorKey: "sites_count",
    displayName: "Сайтов",
    header: () => "Сайтов",
    cell: ({ row }) => {
      return <div className="lowercase">{row.original.sites_count}</div>;
    },
  },
  {
    id: "actions",
    displayName: "Действия",
    cell: ({ row }) => (
      <TemplateTableActions
        {...row.original}
        key={JSON.stringify(row.original)}
      />
    ),
  },
];

const availableSearchFields: Array<
  SearchField<TemplateFiltersValues["searchField"]>
> = [
  {
    displayName: "ID",
    searchFieldName: "id",
  },
  {
    displayName: "Название",
    searchFieldName: "name",
  },
  {
    displayName: "Описание",
    searchFieldName: "description",
  },
];

export const TemplateTable = () => {
  return (
    <TableProvider name={"template-table-state"}>
      <TemplateTableContent />
    </TableProvider>
  );
};

export function TemplateTableContent() {
  const templateFiltersStore = templateStores.useTemplateFiltersStore((s) => s);

  const templatesQuery = templateQueries.useTemplatesQuery({
    query: templateFiltersStore.query,
    search_field: templateFiltersStore.searchField,
    page: templateFiltersStore.page,
    status: templateFiltersStore.status,
    per_page: templateFiltersStore.perPage,
    sort_field: templateFiltersStore.sortField,
    sort_direction: templateFiltersStore.sortDirection,
    start_date: templateFiltersStore.startDate,
    end_date: templateFiltersStore.endDate,
  });

  const [datePickerDate, setDatePickerDate] = React.useState<
    DateRange | undefined
  >(
    templateFiltersStore.startDate && templateFiltersStore.endDate
      ? {
          from: new Date(Date.parse(templateFiltersStore.startDate)),
          to: new Date(Date.parse(templateFiltersStore.endDate)),
        }
      : undefined,
  );

  React.useEffect(() => {
    if (!datePickerDate) return;

    const formatDate = (date: Date | null | undefined) => {
      if (!date) return null;
      const d = new Date(date);
      const year = d.getFullYear();
      const month = ("0" + (d.getMonth() + 1)).slice(-2);
      const day = ("0" + d.getDate()).slice(-2);
      return `${year}-${month}-${day}`;
    };

    templateFiltersStore.setStartDate(formatDate(datePickerDate.from));
    templateFiltersStore.setEndDate(formatDate(datePickerDate.to));
  }, [
    datePickerDate,
    templateFiltersStore.setStartDate,
    templateFiltersStore.setEndDate,
  ]);

  const { isMutating: deleteTemplateMutating } =
    templateMutations.useDeleteTemplateMutation();

  const { isMutating: restoreTemplateMutating } =
    templateMutations.useRestoreTemplateMutation();

  const sizingState = useTableContext((s) => s.sizingState);
  const orderingState = useTableContext((s) => s.orderingState);
  const visibilityState = useTableContext((s) => s.visibilityState);

  const setSizingState = useTableContext((s) => s.setSizeState);
  const setOrderingState = useTableContext((s) => s.setOrderingState);
  const setVisibilityState = useTableContext((s) => s.setVisibilityState);

  const data = React.useMemo(
    () => templatesQuery.data?.data ?? [],
    [templatesQuery.data],
  );
  const meta = React.useMemo(
    () => templatesQuery.data?.meta,
    [templatesQuery.data],
  );

  const table = useReactTable({
    data: data,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    getRowId: (row) => String(row.id),
    rowCount: data.length,
    onSortingChange: (updater) => {
      const newSort =
        updater instanceof Function
          ? updater([
              {
                id: templateFiltersStore.sortField ?? "id",
                desc: templateFiltersStore.sortDirection === "desc",
              },
            ])
          : updater;

      if (!newSort || newSort.length === 0) {
        return;
      }

      templateFiltersStore.setSortField(
        newSort[0].id.toLowerCase() as TemplateFiltersValues["sortField"],
      );
      templateFiltersStore.setSortDirection(newSort[0].desc ? "desc" : "asc");
    },
    onColumnVisibilityChange: setVisibilityState,
    onColumnSizingChange: setSizingState,
    onColumnOrderChange: setOrderingState,
    defaultColumn: {
      minSize: 100,
      maxSize: 800,
    },
    state: {
      sorting: [
        {
          id: templateFiltersStore.sortField ?? "id",
          desc: templateFiltersStore.sortDirection === "desc",
        },
      ],
      columnSizing: sizingState ?? {},
      columnOrder: orderingState ?? [],
      columnVisibility: visibilityState ?? {},
    },
    enableColumnResizing: true,
    columnResizeMode: "onChange",
  });

  const columnSizeVars = React.useMemo(() => {
    const headers = table.getFlatHeaders();
    const colSizes: { [key: string]: number } = {};
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i]!;
      colSizes[`--header-${header.id}-size`] = header.getSize();
      colSizes[`--col-${header.column.id}-size`] = header.column.getSize();
    }
    return colSizes;
  }, [table.getState().columnSizingInfo, table.getState().columnSizing]);

  return (
    <AnimatePresence mode={"popLayout"}>
      <div className="w-full">
        <div className="flex w-full items-center gap-2 py-4">
          <TableSearch
            availableSearchFields={availableSearchFields}
            query={templateFiltersStore.query ?? undefined}
            setQuery={templateFiltersStore.setQuery}
            searchField={templateFiltersStore.searchField ?? undefined}
            setSearchField={templateFiltersStore.setSearchField}
          />

          <TableFilters>
            <Label className="mb-2">Статус</Label>

            <Select
              value={templateFiltersStore.status ?? undefined}
              onValueChange={(value) =>
                templateFiltersStore.setStatus(
                  value as typeof templateFiltersStore.status,
                )
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Выберите статус" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Статус</SelectLabel>
                  <SelectItem value="all">Все</SelectItem>
                  <SelectItem value="deleted">Удаленные</SelectItem>
                  <SelectItem value="active">Активные</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Label className="mb-2">Дата создания</Label>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={"w-full justify-start text-left font-normal"}
                >
                  <CalendarIcon />
                  {datePickerDate?.from ? (
                    datePickerDate.to ? (
                      <>
                        {format(datePickerDate.from, "LLL dd, y")} -{" "}
                        {format(datePickerDate.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(datePickerDate.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Выберите дату</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={datePickerDate?.from}
                  selected={datePickerDate}
                  onSelect={setDatePickerDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </TableFilters>
          <TableColumns table={table} columns={columns} />
        </div>

        <div className="relative rounded-lg border">
          <Loader
            showLoader={
              templatesQuery.isLoading ||
              deleteTemplateMutating > 0 ||
              restoreTemplateMutating > 0
            }
            className={"absolute inset-0 bg-background/50"}
          />

          <ScrollArea className={"w-full"}>
            <Table
              className={"min-w-full"}
              style={{
                ...columnSizeVars,
                width: table.getTotalSize(),
              }}
            >
              <TableHeading table={table} />
              <TableContent table={table} dataLength={columns.length} />
            </Table>

            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <TablePagination
          page={meta?.current_page ?? 1}
          setPage={templateFiltersStore.setPage}
          pageSize={templateFiltersStore.perPage ?? 15}
          setPageSize={templateFiltersStore.setPerPage}
          totalPages={meta?.last_page ?? 1}
        />
      </div>
    </AnimatePresence>
  );
}
