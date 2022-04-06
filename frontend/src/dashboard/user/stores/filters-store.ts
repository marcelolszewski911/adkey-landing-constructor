import { create } from "zustand";
import { ROLES } from "@/api/const";
import { FilterStore, FilterValues } from "@/dashboard/types";
import { UserIndexQueryParams } from "@/api/types";

export type UserFiltersValues = FilterValues<
  Exclude<UserIndexQueryParams, undefined>
>;

export const useUserFiltersStore = create<FilterStore<UserIndexQueryParams>>(
  (set, get) => ({
    query: "",
    setQuery: (value) => set({ query: value, page: 1 }),

    searchField: "email",
    setSearchField: (value) => {
      const { query } = get();

      if (query) {
        set({ searchField: value, page: 1 });
      } else {
        set({ searchField: value });
      }
    },

    role: "",
    setRole: (value) => {
      if (!value) {
        set({ role: "", page: 1 });
        return;
      }

      if (!(value in ROLES)) {
        set({ role: "", page: 1 });
        return;
      }

      set({ role: value, page: 1 });
    },

    page: 1,
    setPage: (value) => set({ page: value }),

    perPage: null,
    setPerPage: (value) => set({ perPage: value, page: 1 }),

    sortField: null,
    setSortField: (value) => set({ sortField: value }),

    sortDirection: null,
    setSortDirection: (value) => set({ sortDirection: value }),

    resetFilters: () =>
      set({
        query: "",
        searchField: undefined,
        role: "",
        page: null,
        perPage: null,
        sortField: null,
        sortDirection: null,
      }),
  }),
);
