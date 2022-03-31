import { create } from "zustand";
import { FilterStore, FilterValues } from "@/dashboard/types";
import { SiteIndexQueryParams } from "@/api/types";

export type SiteFiltersValues = FilterValues<
  Exclude<SiteIndexQueryParams, undefined>
>;

export const useSiteFiltersStore = create<FilterStore<SiteIndexQueryParams>>(
  (set, get) => ({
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

    templateIds: null,
    setTemplateIds: (value) => set({ templateIds: value }),

    tags: null,
    setTags: (value) => set({ tags: value }),

    validity: null,
    setValidity: (value) => set({ validity: value }),

    resetFilters: () =>
      set({
        query: "",
        searchField: undefined,
        page: null,
        perPage: null,
        sortField: null,
        sortDirection: null,
        startDate: null,
        endDate: null,
        templateIds: null,
        tags: null,
      }),
  }),
);
