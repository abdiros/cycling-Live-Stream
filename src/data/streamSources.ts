export const DEFAULT_STREAM_EMBED_URL = "https://freetv.studio/embed/Eurosport2.fr";

export interface RaceStreamMapping {
  /** Keyword or race name (case-insensitive match against UCI race name or discipline) */
  keyword: string;
  /** Embeddable player iframe src URL for this race */
  streamUrl: string;
}

/**
 * Assign custom stream `src` URLs per race/tour.
 * When multiple races run at the same time in the schedule, any race whose name
 * contains one of these keywords will load its dedicated player `src` after OGAds verification.
 * Races without a specific match automatically use DEFAULT_STREAM_EMBED_URL.
 */
export const RACE_STREAM_MAPPINGS: RaceStreamMapping[] = [
  {
    keyword: "UCI WorldTour Live",
    streamUrl: "https://freetv.studio/embed/Eurosport2.fr"
  },
  {
    keyword: "Tour de France",
    streamUrl: "https://freetv.studio/embed/Eurosport2.fr"
  },
  {
    keyword: "Giro d'Italia",
    streamUrl: "https://freetv.studio/embed/Eurosport2.fr"
  },
  {
    keyword: "Vuelta",
    streamUrl: "https://freetv.studio/embed/Eurosport2.fr"
  }
];

export function resolveStreamSourceForRace(raceName: string, disciplineCode = ""): string {
  const haystack = `${raceName} ${disciplineCode}`.toLowerCase();
  for (const mapping of RACE_STREAM_MAPPINGS) {
    const kw = mapping.keyword.trim().toLowerCase();
    if (kw && haystack.includes(kw) && mapping.streamUrl.trim()) {
      return mapping.streamUrl.trim();
    }
  }
  return DEFAULT_STREAM_EMBED_URL;
}
