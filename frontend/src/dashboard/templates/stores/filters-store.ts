import { create } from "zustand";
import { FilterStore, FilterValues } from "@/dashboard/types";
import { TemplateIndexQueryParams } from "@/api/types";

export type TemplateFiltersValues = FilterValues<
  Exclude<TemplateIndexQueryParams, undefined>
>;

export const useTemplateFiltersStore = create<
  FilterStore<TemplateIndexQueryParams>
>((set, get) => ({
  query: "",
  setQuery: (value) => set({ query: value, page: 1 }),

  searchField: "name",
  setSearchField: (value) => {
    const { query } = get();

    if (query) {
      set({ searchField: value, page: 1 });
    } else {
      set({ searchField: value });
    }
  },

  status: "all",
  setStatus: (value) => set({ status: value }),

  page: 1,
  setPage: (value) => set({ page: value }),

  perPage: null,
  setPerPage: (value) => set({ perPage: value, page: 1 }),

  sortField: null,
  setSortField: (value) => set({ sortField: value }),

  sortDirection: null,
  setSortDirection: (value) => set({ sortDirection: value }),

  startDate: null,
  setStartDate: (value) => set({ startDate: value }),

  endDate: null,
  setEndDate: (value) => set({ endDate: value }),

  resetFilters: () =>
    set({
      query: "",
      searchField: undefined,
      status: "all",
      page: null,
      perPage: null,
      sortField: null,
      sortDirection: null,
      startDate: null,
      endDate: null,
    }),
}));
