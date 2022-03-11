import { client } from "../client";
import { wrapResponse } from "../helpers/wrap-response";
import { TypedApi } from "../types";

const serializeFormData = (body: any) => {
  const fb = new FormData();

  if (body.name) {
    fb.append("name", body.name);
  }

  if (body.image) {
    fb.append("image", body.image);
  }

  if (body.compression) {
    fb.append("compression", String(body.compression));
  }

  return fb;
};

export const image: TypedApi<"images"> = {
  index: (init) => wrapResponse(client.GET("/images", init)),

  store: (init) =>
    wrapResponse(
      client.POST("/images", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  show: (init) => wrapResponse(client.GET("/images/{id}", init)),

  update: (init) =>
    wrapResponse(
      client.POST("/images/{id}", {
        ...init,
        bodySerializer: serializeFormData,
      }),
    ),

  destroy: (init) => wrapResponse(client.DELETE("/images/{id}", init)),

  download: (init) => wrapResponse(client.GET("/images/download/{id}", init)),
};
