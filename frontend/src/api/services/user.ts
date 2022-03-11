import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

export const user: TypedApi<"users"> = {
  index: (init) => wrapResponse(client.GET("/users", init)),

  store: (init) => wrapResponse(client.POST("/users", init)),

  show: (init) => wrapResponse(client.GET("/users/{id}", init)),

  update: (init) => wrapResponse(client.PUT("/users/{id}", init)),

  destroy: (init) => wrapResponse(client.DELETE("/users/{id}", init)),

  "change-password": (init) =>
    wrapResponse(client.PATCH("/users/change-password/{id}", init)),
};
