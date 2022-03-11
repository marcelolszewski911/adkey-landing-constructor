import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

export const site: TypedApi<"sites"> = {
  index: (init) => wrapResponse(client.GET("/sites", init)),

  show: (init) => wrapResponse(client.GET("/sites/{id}", init)),

  store: (init) => wrapResponse(client.POST("/sites", init)),

  update: (init) => wrapResponse(client.PUT("/sites/{id}", init)),

  destroy: (init) => wrapResponse(client.DELETE("/sites/{id}", init)),

  duplicate: (init) => wrapResponse(client.POST("/sites/{id}/duplicate", init)),

  "generate-zip": (init) => wrapResponse(client.GET("/sites/{id}/zip", init)),

  deploy: (init) => wrapResponse(client.POST("/sites/{id}/deploy", init)),
};
