export type CamelCase<S extends string> =
  S extends `${infer P1}_${infer P2}${infer P3}`
    ? `${P1}${Uppercase<P2>}${CamelCase<P3>}`
    : S;

export type FilterValues<T> = {
  [K in keyof T as CamelCase<string & K>]: T[K] | null;
};

export type FilterActions<T> = {
  [K in keyof T as `set${Capitalize<CamelCase<string & K>>}`]-?: (
    value: T[K] | null,
  ) => void;
};

export type FilterStore<T> = {
  resetFilters: () => void;
} & FilterValues<T> &
  FilterActions<T>;
