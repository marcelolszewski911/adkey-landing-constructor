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
import { Site, Tag, Template } from "@/api/types";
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
import { SiteTableActions } from "./site-table-actions";
import { siteMutations, siteQueries } from "../queries";
import { type SiteFiltersValues, siteStores } from "../stores";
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
import { TagCombobox } from "./tag-combobox";
import { TemplateCombobox } from "./template-combobox";
import { debounce } from "@/lib/utils";

export type ColumnDefWithDisplayName<T> = ColumnDef<T> & {
  displayName: string;
};

export const columns: ColumnDefWithDisplayName<Site>[] = [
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
    cell: ({ row }) => <div>{row.original.name ?? "-"}</div>,
  },
  {
    id: "description",
    accessorKey: "description",
    displayName: "Описание",
    header: ({ column }) => (
      <TableSortButton column={column}>Описание</TableSortButton>
    ),
    cell: ({ row }) => <div>{row.original.description ?? "-"}</div>,
  },
  {
    id: "seo_id",
    accessorKey: "seo_id",
    displayName: "ID SEO-панели",
    header: ({ column }) => (
      <TableSortButton column={column}>ID SEO-панели</TableSortButton>
    ),
    cell: ({ row }) => (
      <div className="lowercase">{row.original.seo_id ?? "-"}</div>
    ),
  },
  {
    id: "tags",
    accessorKey: "tags",
    displayName: "Теги",
    header: () => <>Теги</>,
    cell: ({ row }) => {
      return (
        <div className="flex flex-wrap gap-2">
          {row.original.tags?.length === 0 && "-"}
          {row.original.tags?.map((tag) => (
            <Badge key={tag.id} variant="secondary">
              {tag.name}
            </Badge>
          ))}
        </div>
      );
    },
  },
  {
    id: "template_id",
    accessorKey: "template.name",
    displayName: "Шаблон",
    header: ({ column }) => (
      <TableSortButton column={column}>Шаблон</TableSortButton>
    ),
    cell: ({ row }) => {
      return (
        <div className="lowercase">{row.original.template?.name ?? "-"}</div>
      );
    },
  },
  {
    id: "is_valid",
    accessorKey: "is_valid",
    displayName: "Валидность",
    header: () => <>Валидность</>,
    cell: ({ row }) => {
      return (
        <Badge variant={row.original.is_valid ? "default" : "destructive"}>
          {row.original.is_valid ? "Валидный" : "Невалидный"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    displayName: "Действия",
    cell: ({ row }) => (
      <SiteTableActions {...row.original} key={JSON.stringify(row.original)} />
    ),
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
];

const availableSearchFields: Array<
  SearchField<SiteFiltersValues["searchField"]>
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
  {
    displayName: "ID SEO-панели",
    searchFieldName: "seo_id",
  },
];

export const SiteTable = () => {
  return (
    <TableProvider name={"site-table-state"}>
      <SiteTableContent />
    </TableProvider>
  );
};

export function SiteTableContent() {
  const siteFiltersStore = siteStores.useSiteFiltersStore((s) => s);

  const sitesQuery = siteQueries.useSitesQuery({
    query: siteFiltersStore.query,
    search_field: siteFiltersStore.searchField,
    page: siteFiltersStore.page,
    validity: siteFiltersStore.validity,
    template_ids: siteFiltersStore.templateIds,
    tags: siteFiltersStore.tags,
    per_page: siteFiltersStore.perPage,
    sort_field: siteFiltersStore.sortField,
    sort_direction: siteFiltersStore.sortDirection,
    start_date: siteFiltersStore.startDate,
    end_date: siteFiltersStore.endDate,
  });

  const [datePickerDate, setDatePickerDate] = React.useState<
    DateRange | undefined
  >(
    siteFiltersStore.startDate && siteFiltersStore.endDate
      ? {
          from: new Date(Date.parse(siteFiltersStore.startDate)),
          to: new Date(Date.parse(siteFiltersStore.endDate)),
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

    siteFiltersStore.setStartDate(formatDate(datePickerDate.from));
    siteFiltersStore.setEndDate(formatDate(datePickerDate.to));
  }, [
    datePickerDate,
    siteFiltersStore.setStartDate,
    siteFiltersStore.setEndDate,
  ]);

  const { isMutating: deleteSiteMutating } =
    siteMutations.useDeleteSiteMutation();

  const { isMutating: duplicateSiteMutating } =
    siteMutations.useDuplicateSiteMutation();

  const sizingState = useTableContext((s) => s.sizingState);
  const orderingState = useTableContext((s) => s.orderingState);
  const visibilityState = useTableContext((s) => s.visibilityState);

  const setSizingState = useTableContext((s) => s.setSizeState);
  const setOrderingState = useTableContext((s) => s.setOrderingState);
  const setVisibilityState = useTableContext((s) => s.setVisibilityState);

  const data = React.useMemo(
    () => sitesQuery.data?.data ?? [],
    [sitesQuery.data],
  );
  const meta = React.useMemo(() => sitesQuery.data?.meta, [sitesQuery.data]);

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
                id: siteFiltersStore.sortField ?? "id",
                desc: siteFiltersStore.sortDirection === "desc",
              },
            ])
          : updater;

      if (!newSort || newSort.length === 0) {
        return;
      }

      siteFiltersStore.setSortField(
        newSort[0].id.toLowerCase() as SiteFiltersValues["sortField"],
      );
      siteFiltersStore.setSortDirection(newSort[0].desc ? "desc" : "asc");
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
          id: siteFiltersStore.sortField ?? "id",
          desc: siteFiltersStore.sortDirection === "desc",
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
            query={siteFiltersStore.query ?? undefined}
            setQuery={siteFiltersStore.setQuery}
            searchField={siteFiltersStore.searchField ?? undefined}
            setSearchField={siteFiltersStore.setSearchField}
          />

          <TableFilters>
            <div>
              <Label className="mb-2">Шаблоны</Label>

              <TemplateCombobox
                onChange={debounce((templates: Template[]) =>
                  siteFiltersStore.setTemplateIds(
                    templates.map((template) => template.id),
                  ),
                )}
              />
            </div>

            <div>
              <Label className="mb-2">Теги</Label>

              <TagCombobox
                onChange={debounce((tags: Tag[]) =>
                  siteFiltersStore.setTags(tags.map((tag) => tag.id)),
                )}
              />
            </div>

            <div>
              <Label className="mb-2">Валидность</Label>

              <Select
                value={siteFiltersStore.validity ?? undefined}
                onValueChange={(value) =>
                  siteFiltersStore.setValidity(
                    value as typeof siteFiltersStore.validity,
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
                    <SelectItem value="valid">Валидные</SelectItem>
                    <SelectItem value="invalid">Невалидные</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div>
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
            </div>
          </TableFilters>
          <TableColumns table={table} columns={columns} />
        </div>

        <div className="relative rounded-lg border">
          <Loader
            showLoader={
              sitesQuery.isLoading ||
              deleteSiteMutating > 0 ||
              duplicateSiteMutating > 0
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
          setPage={siteFiltersStore.setPage}
          pageSize={siteFiltersStore.perPage ?? 15}
          setPageSize={siteFiltersStore.setPerPage}
          totalPages={meta?.last_page ?? 1}
        />
      </div>
    </AnimatePresence>
  );
}
