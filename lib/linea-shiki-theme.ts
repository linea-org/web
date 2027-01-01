import type { ThemeRegistration } from "shiki";

export const lineaTheme: ThemeRegistration = {
  name: "linea",
  type: "light",
  colors: {
    "editor.background": "#fcf8f0",
    "editor.foreground": "#1f1813",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#6f6257" } },
    { scope: ["string"], settings: { foreground: "#8a3c1a" } },
    { scope: ["constant", "constant.numeric", "constant.language"], settings: { foreground: "#3f4f9a" } },
    { scope: ["keyword", "storage", "storage.type"], settings: { foreground: "#1f1813" } },
    { scope: ["entity.name.function", "support.function"], settings: { foreground: "#2f5668" } },
    { scope: ["variable", "meta.object-literal.key"], settings: { foreground: "#3b2f27" } },
    { scope: ["support.type.property-name"], settings: { foreground: "#3b2f27" } },
    { scope: ["punctuation"], settings: { foreground: "#66594e" } },
  ],
};
