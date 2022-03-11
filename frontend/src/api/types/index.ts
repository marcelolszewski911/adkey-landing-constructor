import { operations } from "../generated/types";
import { RequestParams } from "./requests";
import { ApiReturn } from "./responses";

export * from "./requests";
export * from "./responses";
export * from "./wrapped";

export type FilteredOperations<T extends string> = {
  [K in keyof operations as K extends `${T}.${string}`
  ? K
  : never]: operations[K];
};

export type TypedApi<Prefix extends string> = {
  [K in keyof FilteredOperations<Prefix> as K extends `${Prefix}.${infer OpName}`
  ? OpName
  : never]: {} extends RequestParams<K>
  ? () => ApiReturn<K>
  : (init: RequestParams<K>) => ApiReturn<K>;
};
