import { components, operations } from "../generated/types";

export type PaginationMeta =
  operations["users.index"]["responses"]["200"]["content"]["application/json"]["meta"];

export type User = components["schemas"]["UserResource"];
export type Role = components["schemas"]["RoleResource"];
export type UserIndexQueryParams =
  operations["users.index"]["parameters"]["query"];

export type UserLoginBody =
  operations["auth.login"]["requestBody"]["content"]["application/json"];

export type Template = components["schemas"]["TemplateResource"];
export type TemplateIndexQueryParams =
  operations["templates.index"]["parameters"]["query"];

export type Tag = components["schemas"]["TagResource"];
export type TagIndexQueryParams =
  operations["tags.index"]["parameters"]["query"];

export type Site = components["schemas"]["SiteResource"];
export type SiteIndexQueryParams =
  operations["sites.index"]["parameters"]["query"];

export type Image = components["schemas"]["ImageResource"];
export type ImageIndexQueryParams =
  operations["images.index"]["parameters"]["query"];

export type Font = components["schemas"]["FontResource"];
export type FontIndexQueryParams =
  operations["fonts.index"]["parameters"]["query"];
