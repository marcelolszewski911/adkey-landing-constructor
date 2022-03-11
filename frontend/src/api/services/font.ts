import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

const serializeFormData = (body: any) => {
  const fb = new FormData();

  if (body.name) {
    fb.append("name", body.name);
  }

  if (body.font_file) {
    fb.append("font_file", body.font_file);
  }

  return fb;
};

export const font: TypedApi<"fonts"> = {
  index: (init) => wrapResponse(client.GET("/fonts", init)),

  store: (init) =>
    wrapResponse(
      client.POST("/fonts", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  show: (init) => wrapResponse(client.GET("/fonts/{id}", init)),

  update: (init) =>
    wrapResponse(
      client.POST("/fonts/{id}", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  destroy: (init) => wrapResponse(client.DELETE("/fonts/{id}", init)),

  download: (init) => wrapResponse(client.GET("/fonts/download/{id}", init)),
};
