import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

const serializeFormData = (body: any) => {
  const fd = new FormData();

  const file = body.template_file;

  fd.append("name", body.name);

  if (body.description) {
    fd.append("description", body.description);
  }

  if (file) {
    fd.append("template_file", file);
  }

  return fd;
};

export const template: TypedApi<"templates"> = {
  index: (init) => wrapResponse(client.GET("/templates", init)),

  store: async (init) =>
    wrapResponse(
      client.POST("/templates", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  show: (init) => wrapResponse(client.GET("/templates/{id}", init)),

  update: (init) =>
    wrapResponse(
      client.POST("/templates/{id}", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  destroy: (init) => wrapResponse(client.DELETE("/templates/{id}", init)),

  restore: (init) =>
    wrapResponse(client.PATCH("/templates/{id}/restore", init)),

  download: (init) =>
    wrapResponse(client.GET("/templates/{id}/download", init)),
};
