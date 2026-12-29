export type PaletteName = "titanium" | "aurora" | "light";

/** Your contact details. Leave one empty and it stays off the site. */
export const contact = {
  email: "choudharyfarukh030@gmail.com",
  whatsapp: "", // "923001234567": country code first, digits only
  linkedin: "", // "https://www.linkedin.com/in/your-name"
  calendar: "", // "https://cal.com/your-name"
  cv: "", // "./cv.pdf": put the file in public/
  github: "https://github.com/chaudhryfarukh",
};

/** The colours visitors see first. If you change it, also change data-palette and theme-color at the top of index.html. The menu button and the footer let them switch; set showPalettes to false to hide both. */
export const defaultPalette: PaletteName = "light";
export const showPalettes = true;

/** The metal cursor with a light trail, for visitors with a mouse. Set to false for the normal cursor. */
export const showCursor = false;

/** Particle colours and the browser bar colour. The matching page colours are at the top of styles.css. */
export const palettes: Record<PaletteName, { label: string; stops: [string, string, string, string]; accent: string; bar: string; light?: boolean }> = {
  titanium: { label: "Titanium", stops: ["#f2f5fb", "#9fc0ff", "#ffb0cb", "#ffe3b0"], accent: "#ffffff", bar: "#0a0b0d" },
  aurora: { label: "Aurora", stops: ["#f1fff5", "#9df2bb", "#b9b8ff", "#e2b8ff"], accent: "#ffffff", bar: "#090c0b" },
  light: { label: "Light", stops: ["#2b313d", "#6570c9", "#d6458a", "#9a5fd0"], accent: "#12151b", bar: "#eceef2", light: true },
};
