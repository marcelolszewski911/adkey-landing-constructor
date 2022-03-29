import { z } from "zod";
import { FieldConfig, SectionConfig } from "./types";

export const fieldToZod = (fld: FieldConfig): z.ZodTypeAny => {
  switch (fld.type) {
    case "text":
    case "textarea":
      return z.string().default(fld.default);
    case "image":
      return z.string().url().default(fld.default);
    case "boolean":
      return z.boolean().default(fld.default);
    case "number":
      return z.coerce.number().default(fld.default);
    case "color":
      return z
        .string()
        .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color")
        .default(fld.default);
    case "select": {
      const opts = fld.options.map((o) => o.value) as [string, ...string[]];
      return z.enum(opts).default(fld.default);
    }
    case "font": {
      const opts = fld.options.map((o) => o.value) as [string, ...string[]];
      let sch: z.ZodTypeAny = z.enum(opts);

      if (fld.allowCustom) {
        sch = z.object({
          value: z.union([sch, z.string().min(1)]),
          isCustom: z.boolean().default(false),
        });
      }

      return sch.default(fld.default);
    }
    case "object": {
      const shape: Record<string, z.ZodTypeAny> = {};
      fld.fields.forEach((f) => (shape[f.id] = fieldToZod(f)));
      return z.object(shape).default(fld.default ?? {});
    }
    case "array": {
      const itemSch = fieldToZod(fld.itemType);
      return z.array(itemSch).default(fld.default ?? []);
    }
  }
};

// Build schema for a single language
export const buildLanguageSchema = (sections: SectionConfig[]) => {
  const shape: Record<string, z.ZodTypeAny> = {};

  sections.forEach((s) => {
    const secShape: Record<string, z.ZodTypeAny> = {};
    s.fields.forEach((f) => (secShape[f.id] = fieldToZod(f)));
    shape[s.id] = z.object(secShape);
  });

  return z.object(shape);
};

// Get default values for a single language
export const getLanguageDefaultValues = (sections: SectionConfig[]) => {
  const out: Record<string, any> = {};

  sections.forEach((s) => {
    out[s.id] = {};
    s.fields.forEach((f) => {
      if (f.type === "object") {  
        out[s.id][f.id] = f.fields.reduce ((acc, f) => {
          // @ts-ignore
          acc[f.id] = f.default;
          return acc;
        }, {});
      } else {
        out[s.id][f.id] = f.default;
      }

      if (f.type === "font") {
        out[s.id][f.id] = {
          value: f.default,
          isCustom: false,
        };
      }
    });
  });

  return out;
};

// Helper to extract language-specific data from the combined form data
export const extractLanguageData = (
  data: Record<string, any>,
  languageCode: string,
) => {
  return data[languageCode] || {};
};

// Helper to combine language-specific data into the final form data
export const combineLanguageData = (
  languageData: Record<string, any>,
  languageCode: string,
) => {
  return {
    [languageCode]: languageData,
  };
};
