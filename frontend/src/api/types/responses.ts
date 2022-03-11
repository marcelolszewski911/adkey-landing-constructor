import { operations } from "../generated/types";

export type AllResponses<T extends keyof operations> = {
  [K in keyof operations[T]["responses"]]?: operations[T]["responses"][K] extends {
    content: { [mediaType: string]: unknown };
  }
    ? {
        [M in keyof operations[T]["responses"][K]["content"]]?: operations[T]["responses"][K]["content"][M];
      }
    : undefined;
};

export type ResponseUnion<T extends keyof operations> = {
  [K in keyof operations[T]["responses"]]: operations[T]["responses"][K] extends {
    content: { "application/json": infer JsonContent };
  }
    ? { status: K } & JsonContent
    : operations[T]["responses"][K] extends {
          content: { [mediaType: string]: unknown };
        }
      ? { status: K } & {
          [M in keyof operations[T]["responses"][K]["content"]]?: operations[T]["responses"][K]["content"][M];
        }
      : { status: K; content?: undefined };
}[keyof operations[T]["responses"]];

export type ApiReturn<T extends keyof operations> = Promise<ResponseUnion<T>>;
