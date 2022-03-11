import { operations } from "../generated/types";

type Defined<T> = T extends never ? never : T;

type FilterNever<T> = {
  [K in keyof T as T[K] extends never ? never : K]: T[K];
};

type Params<T extends keyof operations> = {
  query: Defined<
    operations[T]["parameters"] extends { query?: infer Q }
      ? Exclude<Q, undefined>
      : never
  >;
  header: Defined<
    operations[T]["parameters"] extends { header?: infer H }
      ? Exclude<H, undefined>
      : never
  >;
  path: Defined<
    operations[T]["parameters"] extends { path?: infer P }
      ? Exclude<P, undefined>
      : never
  >;
  cookie: Defined<
    operations[T]["parameters"] extends { cookie?: infer C }
      ? Exclude<C, undefined>
      : never
  >;
};

export type RequestParams<T extends keyof operations> =
  (operations[T]["requestBody"] extends {
    content:
      | {
          "application/json": infer U;
        }
      | {
          "multipart/form-data": infer U;
        };
  }
    ? { body: U }
    : {}) &
    ({} extends FilterNever<Params<T>>
      ? {}
      : { params: FilterNever<Params<T>> });
