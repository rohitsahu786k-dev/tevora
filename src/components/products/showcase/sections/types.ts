/** cutout: transparent render; studio: shot on white; photo: full-bleed image. */
export type ShowcaseImage = {
  src: string;
  alt: string;
  mode: "cutout" | "studio" | "photo";
};

export type SpecGroup = {
  name: string;
  items: {
    label: string;
    value: string | null;
    unit?: string;
    note?: string;
  }[];
};

export const sectionTitleClass =
  "text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance";

export const sectionKickerClass =
  "text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase";
