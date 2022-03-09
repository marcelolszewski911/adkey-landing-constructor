import { paths } from "./generated/types";
import createClient, { type Middleware } from "@/lib/openapi-fetch";

const middleware: Middleware = {
  onRequest({ request }) {
    request.headers.set(
      "Authorization",
      `Bearer ${localStorage.getItem("accessToken")}`,
    );

    return request;
  },

  onResponse(a) {
    console.log(a.schemaPath);
    return a.response;
  },
};

export const client = createClient<paths>({
  baseUrl: import.meta.env.VITE_API_URL,
  headers: {
    Accept: "application/json",
  },
});

client.use(middleware);
