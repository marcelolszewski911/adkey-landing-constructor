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
import { Loader } from "@/components/ui/loader";
import { TablePagination } from "@/components/table/table-pagination";
import { Badge } from "@/components/ui/badge";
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
import { Label } from "@/components/ui/label";
import { UserTableActions } from "./user-table-actions";
import { UserFiltersValues } from "../stores";
import { userMutations, userQueries } from "../queries";
import { userStores } from "../stores";
import { renderRole } from "../helpers";
import { ROLES } from "@/api/const";
import { User } from "@/api/types";

export type ColumnDefWithDisplayName<T> = ColumnDef<T> & {
  displayName: string;
};

export const columns: ColumnDefWithDisplayName<User>[] = [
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
    displayName: "Имя",
    header: ({ column }) => (
      <TableSortButton column={column}>Имя</TableSortButton>
    ),
    cell: ({ row }) => <div>{row.original.name}</div>,
  },
  {
    id: "email",
    accessorKey: "email",
    displayName: "Email",
    header: ({ column }) => (
      <TableSortButton column={column}>Email</TableSortButton>
    ),
    cell: ({ row }) => <div>{row.original.email}</div>,
  },
  {
    id: "roles",
    accessorKey: "roles",
    displayName: "Роли",
    header: () => <div>Роли</div>,
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.roles.map((r) => (
          <Badge variant="secondary" className="uppercase" key={r.name}>
            {renderRole(r.name)}
          </Badge>
        ))}
      </div>
    ),
  },
  {
    id: "created_at",
    accessorKey: "created_at",
    displayName: "Дата регистрации",
    header: ({ column }) => (
      <TableSortButton column={column}>Дата регистрации</TableSortButton>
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
    id: "actions",
    displayName: "Действия",
    cell: ({ row }) => <UserTableActions {...row.original} />,
  },
];

const availableSearchFields: Array<
  SearchField<UserFiltersValues["searchField"]>
> = [
  {
    displayName: "ID",
    searchFieldName: "id",
  },
  {
    displayName: "Имя",
    searchFieldName: "name",
  },
  {
    displayName: "Email",
    searchFieldName: "email",
  },
];

export const UserTable = () => {
  return (
    <TableProvider name={"user-table-state"}>
      <UserTableContent />
    </TableProvider>
  );
};

export function UserTableContent() {
  const userFiltersStore = userStores.useUserFiltersStore((s) => s);

  const usersQuery = userQueries.useUsersQuery({
    query: userFiltersStore.query,
    search_field: userFiltersStore.searchField,
    role: userFiltersStore.role,
    page: userFiltersStore.page,
    per_page: userFiltersStore.perPage,
    sort_field: userFiltersStore.sortField,
    sort_direction: userFiltersStore.sortDirection,
  });

  const { isMutating: deleteUserMutating } =
    userMutations.useDeleteUserMutation();

  const sizingState = useTableContext((s) => s.sizingState);
  const orderingState = useTableContext((s) => s.orderingState);
  const visibilityState = useTableContext((s) => s.visibilityState);

  const setSizingState = useTableContext((s) => s.setSizeState);
  const setOrderingState = useTableContext((s) => s.setOrderingState);
  const setVisibilityState = useTableContext((s) => s.setVisibilityState);

  const data = React.useMemo(
    () => usersQuery.data?.data ?? [],
    [usersQuery.data],
  );
  const meta = React.useMemo(() => usersQuery.data?.meta, [usersQuery.data]);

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
                id: userFiltersStore.sortField ?? "id",
                desc: userFiltersStore.sortDirection === "desc",
              },
            ])
          : updater;

      if (!newSort || newSort.length === 0) {
        return;
      }

      userFiltersStore.setSortField(
        newSort[0].id.toLowerCase() as UserFiltersValues["sortField"],
      );
      userFiltersStore.setSortDirection(newSort[0].desc ? "desc" : "asc");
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
          id: userFiltersStore.sortField ?? "id",
          desc: userFiltersStore.sortDirection === "desc",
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
            query={userFiltersStore.query ?? undefined}
            setQuery={userFiltersStore.setQuery}
            searchField={userFiltersStore.searchField ?? undefined}
            setSearchField={userFiltersStore.setSearchField}
          />

          <TableFilters>
            <Label className="mb-2">Роль</Label>
            <Select
              value={userFiltersStore.role ?? "all"}
              onValueChange={(value) => userFiltersStore.setRole(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Выберите роль" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Роли</SelectLabel>
                  <SelectItem value="all">Все</SelectItem>
                  {Object.keys(ROLES).map((role, idx) => (
                    <SelectItem key={role + idx} value={role}>
                      {renderRole(role)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </TableFilters>
          <TableColumns table={table} columns={columns} />
        </div>

        <div className="relative rounded-lg border">
          <Loader
            showLoader={usersQuery.isLoading || deleteUserMutating > 0}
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
          setPage={userFiltersStore.setPage}
          pageSize={userFiltersStore.perPage ?? 15}
          setPageSize={userFiltersStore.setPerPage}
          totalPages={meta?.last_page ?? 1}
        />
      </div>
    </AnimatePresence>
  );
}
