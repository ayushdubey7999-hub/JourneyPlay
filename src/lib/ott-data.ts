export type JourneyTravelMode = "train" | "bus" | "hotel";
export type ContentLanguage = "Hindi" | "Tamil" | "Telugu" | "English";
export type ContentCategory =
  | "Short Movies"
  | "Movies"
  | "Series Episodes"
  | "Kids Content"
  | "Comedy Specials"
  | "Travel Documentaries";

export type JourneyFit = "short" | "medium" | "long";

export interface OttContent {
  id: string;
  title: string;
  language: ContentLanguage;
  category: ContentCategory;
  type: "movie" | "mini-series" | "series" | "kids" | "special" | "documentary";
  durationMinutes: number;
  maturityRating: string;
  description: string;
  partner: string;
  routeFit: JourneyFit;
  trending: boolean;
  recentlyAdded: boolean;
  shortList: boolean;
  languageStory: string;
}

export interface TimePack {
  id: string;
  name: string;
  minutes: number;
  price: number;
  recommended: boolean;
  badge: string;
  description: string;
}

export interface FeaturedSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
}

export interface QuickCategory {
  id: ContentCategory;
  title: string;
  description: string;
  icon: string;
}

export const contentCatalog: OttContent[] = [
  {
    id: "cabin-cut",
    title: "Cabin Cut",
    language: "Hindi",
    category: "Short Movies",
    type: "movie",
    durationMinutes: 42,
    maturityRating: "U/A 13+",
    description: "A sharp cabin mystery built for a short trip window.",
    partner: "SkyRail Studios",
    routeFit: "short",
    trending: true,
    recentlyAdded: true,
    shortList: true,
    languageStory: "Hindi picks"
  },
  {
    id: "signal-lost",
    title: "Signal Lost",
    language: "Tamil",
    category: "Movies",
    type: "movie",
    durationMinutes: 108,
    maturityRating: "U/A 16+",
    description: "A commuter thriller that moves fast enough for a mid-length ride.",
    partner: "Coastline Media",
    routeFit: "medium",
    trending: true,
    recentlyAdded: true,
    shortList: false,
    languageStory: "Tamil picks"
  },
  {
    id: "window-seat-wins",
    title: "Window Seat Wins",
    language: "English",
    category: "Comedy Specials",
    type: "special",
    durationMinutes: 27,
    maturityRating: "U",
    description: "Stand-up and travel stories with zero setup time.",
    partner: "Pulse Play",
    routeFit: "short",
    trending: true,
    recentlyAdded: false,
    shortList: true,
    languageStory: "English picks"
  },
  {
    id: "platform-stories",
    title: "Platform Stories",
    language: "Hindi",
    category: "Travel Documentaries",
    type: "documentary",
    durationMinutes: 58,
    maturityRating: "U",
    description: "Short travel routes, food stops, and station culture in one fast watch.",
    partner: "JourneyFrame",
    routeFit: "short",
    trending: false,
    recentlyAdded: true,
    shortList: true,
    languageStory: "Hindi picks"
  },
  {
    id: "late-night-mini",
    title: "Late Night Mini",
    language: "Telugu",
    category: "Series Episodes",
    type: "mini-series",
    durationMinutes: 96,
    maturityRating: "U/A 13+",
    description: "A compact suspense arc designed for the second leg of a journey.",
    partner: "BlueLine Originals",
    routeFit: "medium",
    trending: true,
    recentlyAdded: true,
    shortList: false,
    languageStory: "Telugu picks"
  },
  {
    id: "kids-capsule",
    title: "Kids Capsule",
    language: "English",
    category: "Kids Content",
    type: "kids",
    durationMinutes: 23,
    maturityRating: "U",
    description: "Quick animated stories that keep younger travelers occupied.",
    partner: "BrightLoop Kids",
    routeFit: "short",
    trending: false,
    recentlyAdded: true,
    shortList: true,
    languageStory: "English picks"
  },
  {
    id: "full-arc",
    title: "Full Arc",
    language: "Hindi",
    category: "Movies",
    type: "movie",
    durationMinutes: 136,
    maturityRating: "U/A 16+",
    description: "A full-length feature for longer journeys and full packs.",
    partner: "Vista Stream",
    routeFit: "long",
    trending: true,
    recentlyAdded: false,
    shortList: false,
    languageStory: "Hindi picks"
  },
  {
    id: "shoreline-chapters",
    title: "Shoreline Chapters",
    language: "Tamil",
    category: "Series Episodes",
    type: "series",
    durationMinutes: 184,
    maturityRating: "U/A 13+",
    description: "A slow-burn series for travelers with time left after boarding.",
    partner: "Frame Nine",
    routeFit: "long",
    trending: false,
    recentlyAdded: true,
    shortList: false,
    languageStory: "Tamil picks"
  },
  {
    id: "terminal-laughs",
    title: "Terminal Laughs",
    language: "English",
    category: "Comedy Specials",
    type: "special",
    durationMinutes: 51,
    maturityRating: "U/A",
    description: "A fast comedy set built for wait times and layovers.",
    partner: "Laugh Rail",
    routeFit: "short",
    trending: true,
    recentlyAdded: true,
    shortList: true,
    languageStory: "English picks"
  },
  {
    id: "route-reset",
    title: "Route Reset",
    language: "Telugu",
    category: "Travel Documentaries",
    type: "documentary",
    durationMinutes: 74,
    maturityRating: "U",
    description: "Long-form route planning and scenic shots for premium travel time.",
    partner: "Mapline Docs",
    routeFit: "medium",
    trending: false,
    recentlyAdded: true,
    shortList: false,
    languageStory: "Telugu picks"
  },
  {
    id: "quick-connection",
    title: "Quick Connection",
    language: "Hindi",
    category: "Short Movies",
    type: "movie",
    durationMinutes: 19,
    maturityRating: "U",
    description: "A rapid watch for a transfer, delay, or snack break.",
    partner: "Spark Reel",
    routeFit: "short",
    trending: true,
    recentlyAdded: true,
    shortList: true,
    languageStory: "Hindi picks"
  },
  {
    id: "trackside-saga",
    title: "Trackside Saga",
    language: "Tamil",
    category: "Movies",
    type: "movie",
    durationMinutes: 121,
    maturityRating: "U/A 13+",
    description: "A dramatic feature for long-distance travelers with plenty of battery left.",
    partner: "Northern Reel",
    routeFit: "long",
    trending: true,
    recentlyAdded: false,
    shortList: false,
    languageStory: "Tamil picks"
  },
  {
    id: "cloud-bound",
    title: "Cloud Bound",
    language: "English",
    category: "Travel Documentaries",
    type: "documentary",
    durationMinutes: 63,
    maturityRating: "U",
    description: "A calm documentary for hotel stays and longer downtimes.",
    partner: "Atlas Motion",
    routeFit: "medium",
    trending: false,
    recentlyAdded: true,
    shortList: false,
    languageStory: "English picks"
  }
];

export const timePacks: TimePack[] = [
  {
    id: "pack-1h",
    name: "1 Hour Pack",
    minutes: 60,
    price: 19,
    recommended: false,
    badge: "Quick top-up",
    description: "Best for a short delay or a quick connection."
  },
  {
    id: "pack-2h",
    name: "2 Hour Pack",
    minutes: 120,
    price: 29,
    recommended: true,
    badge: "Recommended",
    description: "Balanced for most city-to-city routes."
  },
  {
    id: "pack-5h",
    name: "5 Hour Pack",
    minutes: 300,
    price: 59,
    recommended: false,
    badge: "Long watch",
    description: "Made for long-haul journeys and full evenings."
  },
  {
    id: "pack-full",
    name: "Full Journey Pack",
    minutes: 480,
    price: 99,
    recommended: true,
    badge: "Best value",
    description: "Covers the entire journey and a buffer after arrival."
  }
];

export const featuredSlides: FeaturedSlide[] = [
  {
    id: "slide-short",
    eyebrow: "Short-form first",
    title: "Travel-friendly picks that fit a tight window.",
    description: "Jump into movies under 2 hours, comedy specials, and short documentaries without wasting a minute.",
    cta: "Start watching"
  },
  {
    id: "slide-language",
    eyebrow: "Language aware",
    title: "Fast language switching for every stop on your route.",
    description: "Hindi, Tamil, Telugu, and English rows update around the selected preference.",
    cta: "Browse languages"
  },
  {
    id: "slide-wallet",
    eyebrow: "Time wallet",
    title: "Buying time feels like adding battery to entertainment.",
    description: "Top up instantly, pause when you pause, and stop access the moment your time ends.",
    cta: "Top up now"
  }
];

export const quickCategories: QuickCategory[] = [
  {
    id: "Short Movies",
    title: "Short Movies",
    description: "Under 1 hour",
    icon: "00:59"
  },
  {
    id: "Movies",
    title: "Movies",
    description: "1-2 hour features",
    icon: "1h 45m"
  },
  {
    id: "Series Episodes",
    title: "Series Episodes",
    description: "Quick episode runs",
    icon: "EP"
  },
  {
    id: "Kids Content",
    title: "Kids Content",
    description: "Safe and short",
    icon: "KIDS"
  },
  {
    id: "Comedy Specials",
    title: "Comedy Specials",
    description: "Instant laughs",
    icon: "LOL"
  },
  {
    id: "Travel Documentaries",
    title: "Travel Documentaries",
    description: "Stories on the move",
    icon: "MAP"
  }
];

export const contentLanguages: ContentLanguage[] = ["Hindi", "Tamil", "Telugu", "English"];

export const travelModeLabels: Record<JourneyTravelMode, string> = {
  train: "Train",
  bus: "Bus",
  hotel: "Hotel"
};

export function minutesToHoursLabel(minutes: number) {
  if (minutes <= 0) {
    return "0m";
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}
