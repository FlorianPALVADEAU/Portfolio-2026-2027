import { sampleProjects } from "./samples";

/**
 * Every project and note that ships, in display order. Imports are explicit so a missing file
 * fails the build, and the loader still validates what each file contains.
 */
export const registry = {
  project: {
    overbound: {
      structure: () => import("./overbound/project"),
      text: {
        fr: () => import("./overbound/i18n/fr.json"),
        en: () => import("./overbound/i18n/en.json"),
        de: () => import("./overbound/i18n/de.json"),
      },
    },
    "meet-florian": {
      structure: () => import("./meet-florian/project"),
      text: {
        fr: () => import("./meet-florian/i18n/fr.json"),
        en: () => import("./meet-florian/i18n/en.json"),
        de: () => import("./meet-florian/i18n/de.json"),
      },
    },
    ...sampleProjects,
  },
  note: {
    "sample-note": {
      structure: () => import("./sample-note/note"),
      text: {
        fr: () => import("./sample-note/i18n/fr.json"),
        en: () => import("./sample-note/i18n/en.json"),
        de: () => import("./sample-note/i18n/de.json"),
      },
    },
  },
} as const;
