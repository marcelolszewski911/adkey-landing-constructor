import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

export const tag: TypedApi<"tags"> = {
  index: (init) => wrapResponse(client.GET("/tags", init)),

  show: (init) => wrapResponse(client.GET("/tags/{id}", init)),

  store: (init) => wrapResponse(client.POST("/tags", init)),

  update: (init) => wrapResponse(client.PUT("/tags/{id}", init)),

  destroy: (init) => wrapResponse(client.DELETE("/tags/{id}", init)),
};
