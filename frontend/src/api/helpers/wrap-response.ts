import { operations } from "../generated/types";
import { ApiReturn, ResponseUnion } from "../types";
import { parseResponse } from "./parse-response";

export async function wrapResponse<T extends keyof operations>(
  runner: Promise<Response>,
): ApiReturn<T> {
  const response = await runner;

  const status = response.status as keyof operations[T]["responses"];

  const ct = response.headers.get("Content-Type") ?? "";

  if (ct.includes("application/json")) {
    const json = (await parseResponse(response)) as object;

    return { status, ...json } as ResponseUnion<T>;
  } else {
    const data = await parseResponse(response);

    return { status, [ct]: data } as unknown as ResponseUnion<T>;
  }
}
