import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

export const auth: TypedApi<"auth"> = {
  login: (init) => wrapResponse(client.POST("/auth/login", init)),
  logout: () => wrapResponse(client.POST("/auth/logout")),
  me: () => wrapResponse(client.GET("/auth/me")),
};
