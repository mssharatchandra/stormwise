import type { Locale } from "@/lib/types";

/**
 * UI chrome strings for the three demo languages. AI-generated content
 * (plans, checklists, chat) is produced natively in the user's language by
 * Gemini — these dictionaries cover only the interface itself.
 */

export interface Dictionary {
  tagline: string;
  onboarding: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    homeLabel: string;
    homePlaceholder: string;
    workLabel: string;
    workPlaceholder: string;
    workSkip: string;
    dwellingLabel: string;
    dwellings: Record<string, string>;
    commuteLabel: string;
    commutes: Record<string, string>;
    householdLabel: string;
    adults: string;
    children: string;
    elderly: string;
    pets: string;
    medical: string;
    basementVehicle: string;
    start: string;
    searching: string;
    privacyNote: string;
  };
  dashboard: {
    riskNow: string;
    rainfall: string;
    terrain: string;
    catchment: string;
    next24h: string;
    next72h: string;
    humidity: string;
    wind: string;
    temperature: string;
    hourlyTitle: string;
    dailyTitle: string;
    nearestHotspot: string;
    relativeElevation: string;
    riverDischarge: string;
    ofMedian: string;
    phase: Record<string, string>;
    levels: Record<string, string>;
    refresh: string;
    editProfile: string;
  };
  commute: {
    title: string;
    subtitle: string;
    worstPoint: string;
    distance: string;
    duration: string;
    satellite: string;
    hotspots: string;
    noWork: string;
    loading: string;
  };
  plan: {
    title: string;
    subtitle: string;
    generate: string;
    regenerate: string;
    generating: string;
    priorities: Record<string, string>;
    windows: Record<string, string>;
    householdNotes: string;
    commuteAdvice: string;
    aiDisclaimer: string;
  };
  checklist: {
    title: string;
    subtitle: string;
    generate: string;
    generating: string;
    progress: string;
    categories: Record<string, string>;
  };
  chat: {
    title: string;
    placeholder: string;
    send: string;
    thinking: string;
    intro: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    enable: string;
    enabled: string;
    denied: string;
    unsupported: string;
    unconfigured: string;
  };
  briefing: { title: string; subtitle: string };
  helplines: { title: string };
  footer: { dataSources: string };
  errors: { generic: string; aiUnconfigured: string };
}

const en: Dictionary = {
  tagline: "Your AI friend for the monsoon",
  onboarding: {
    title: "Namaskara! I'm Mitra.",
    subtitle:
      "60 seconds of setup and I'll watch the skies, the drains and your commute — for your exact home, your exact family.",
    nameLabel: "What should I call you?",
    namePlaceholder: "Your name",
    homeLabel: "Where is home?",
    homePlaceholder: "Search your area — e.g. Indiranagar, HSR Layout…",
    workLabel: "Where do you commute to?",
    workPlaceholder: "Office / college area (optional)",
    workSkip: "I don't commute",
    dwellingLabel: "Your home is…",
    dwellings: {
      "apartment-high": "Apartment (2nd floor+)",
      "apartment-ground": "Ground-floor apartment",
      "independent-house": "Independent house",
      "basement-parking": "Building with basement parking",
    },
    commuteLabel: "You usually travel by…",
    commutes: {
      "two-wheeler": "Two-wheeler",
      car: "Car",
      "bus-metro": "Bus / Metro",
      walk: "Walk",
      wfh: "Work from home",
    },
    householdLabel: "Who's in the household?",
    adults: "Adults",
    children: "Children",
    elderly: "Elderly",
    pets: "Pets at home",
    medical: "Ongoing medical needs",
    basementVehicle: "Vehicle parked in basement",
    start: "Start protecting my monsoon",
    searching: "Searching…",
    privacyNote:
      "No account required. Your profile stays on this device and can be reset at any time.",
  },
  dashboard: {
    riskNow: "Flood risk at home",
    rainfall: "Rainfall load",
    terrain: "Terrain vulnerability",
    catchment: "Catchment state",
    next24h: "next 24h",
    next72h: "next 72h",
    humidity: "Humidity",
    wind: "Wind",
    temperature: "Temperature",
    hourlyTitle: "Next 24 hours of rain",
    dailyTitle: "4-day outlook",
    nearestHotspot: "Nearest flood hotspot",
    relativeElevation: "vs. surroundings",
    riverDischarge: "River discharge",
    ofMedian: "of 90-day median",
    phase: {
      before: "Prepare — rain is coming",
      during: "It's raining — stay sharp",
      after: "Recovery — after the rain",
    },
    levels: { low: "Low", moderate: "Moderate", high: "High", severe: "Severe" },
    refresh: "Refresh",
    editProfile: "Edit profile",
  },
  commute: {
    title: "Your commute, as a flood digital twin",
    subtitle:
      "Real road route, real elevation profile, real hotspot data — coloured by where water will actually pond.",
    worstPoint: "Worst chokepoint",
    distance: "Distance",
    duration: "Typical time",
    satellite: "NASA satellite rain",
    hotspots: "Flood hotspots",
    noWork: "Add a work location in your profile to unlock commute analysis.",
    loading: "Computing your route's flood physics…",
  },
  plan: {
    title: "Your 72-hour plan",
    subtitle: "Generated for your household from live conditions — not a generic list.",
    generate: "Generate my plan",
    regenerate: "Regenerate",
    generating: "Reading the skies for you…",
    priorities: { critical: "Critical", important: "Important", "good-to-have": "Good to have" },
    windows: {
      now: "Now",
      "next-24h": "Next 24h",
      "next-72h": "Next 72h",
      "during-event": "During rain",
      "after-event": "After",
    },
    householdNotes: "For your household",
    commuteAdvice: "Your commute",
    aiDisclaimer: "AI-generated guidance grounded in live data. In an emergency, call the helplines.",
  },
  checklist: {
    title: "Emergency kit checklist",
    subtitle: "Tailored to your family — ticks are saved on this device.",
    generate: "Build my checklist",
    generating: "Packing your kit…",
    progress: "ready",
    categories: {
      "water-food": "Water & food",
      "power-light": "Power & light",
      documents: "Documents",
      medical: "Medical",
      home: "Home",
      vehicle: "Vehicle",
      family: "Family",
    },
  },
  chat: {
    title: "Ask Mitra",
    placeholder: "“Should I move my car tonight?”",
    send: "Send",
    thinking: "Mitra is checking live data…",
    intro: "I can see your live local risk. Ask me anything about tonight, your commute, or your home.",
  },
  alerts: {
    title: "Real-time alerts",
    subtitle: "Push notification the moment your home's risk escalates to high or severe.",
    enable: "Enable alerts",
    enabled: "Alerts active for this device",
    denied: "Notifications are blocked in browser settings.",
    unsupported: "This browser does not support push notifications.",
    unconfigured: "Browser notifications are unavailable here; in-app alerts remain active.",
  },
  briefing: {
    title: "Today's video briefing",
    subtitle: "A cinematic 20-second brief rendered live from today's real data.",
  },
  helplines: { title: "Emergency helplines" },
  footer: {
    dataSources:
      "Live data: Open-Meteo (IMD-region models) · Copernicus GLO-90 DEM · Copernicus GloFAS · NASA GPM IMERG · OpenStreetMap/OSRM · BBMP/KSNDMC flood records",
  },
  errors: {
    generic: "Something went wrong fetching live data. Please retry.",
    aiUnconfigured: "AI features need a Gemini API key on the server.",
  },
};

const kn: Dictionary = {
  tagline: "ಮಳೆಗಾಲದ ನಿಮ್ಮ AI ಮಿತ್ರ",
  onboarding: {
    title: "ನಮಸ್ಕಾರ! ನಾನು ಮಿತ್ರ.",
    subtitle:
      "60 ಸೆಕೆಂಡುಗಳ ಸೆಟಪ್ — ನಿಮ್ಮ ಮನೆ, ನಿಮ್ಮ ಕುಟುಂಬ, ನಿಮ್ಮ ಪ್ರಯಾಣಕ್ಕಾಗಿ ನಾನು ಆಕಾಶ ಮತ್ತು ಚರಂಡಿಗಳನ್ನು ಗಮನಿಸುತ್ತೇನೆ.",
    nameLabel: "ನಿಮ್ಮನ್ನು ಏನೆಂದು ಕರೆಯಲಿ?",
    namePlaceholder: "ನಿಮ್ಮ ಹೆಸರು",
    homeLabel: "ಮನೆ ಎಲ್ಲಿದೆ?",
    homePlaceholder: "ನಿಮ್ಮ ಪ್ರದೇಶ ಹುಡುಕಿ — ಉದಾ. ಇಂದಿರಾನಗರ, HSR ಲೇಔಟ್…",
    workLabel: "ನೀವು ಎಲ್ಲಿಗೆ ಪ್ರಯಾಣಿಸುತ್ತೀರಿ?",
    workPlaceholder: "ಕಚೇರಿ / ಕಾಲೇಜು ಪ್ರದೇಶ (ಐಚ್ಛಿಕ)",
    workSkip: "ನಾನು ಪ್ರಯಾಣಿಸುವುದಿಲ್ಲ",
    dwellingLabel: "ನಿಮ್ಮ ಮನೆ…",
    dwellings: {
      "apartment-high": "ಅಪಾರ್ಟ್‌ಮೆಂಟ್ (2ನೇ ಮಹಡಿ+)",
      "apartment-ground": "ನೆಲಮಹಡಿ ಅಪಾರ್ಟ್‌ಮೆಂಟ್",
      "independent-house": "ಸ್ವತಂತ್ರ ಮನೆ",
      "basement-parking": "ಬೇಸ್‌ಮೆಂಟ್ ಪಾರ್ಕಿಂಗ್ ಇರುವ ಕಟ್ಟಡ",
    },
    commuteLabel: "ನೀವು ಸಾಮಾನ್ಯವಾಗಿ ಪ್ರಯಾಣಿಸುವುದು…",
    commutes: {
      "two-wheeler": "ದ್ವಿಚಕ್ರ ವಾಹನ",
      car: "ಕಾರು",
      "bus-metro": "ಬಸ್ / ಮೆಟ್ರೋ",
      walk: "ನಡಿಗೆ",
      wfh: "ಮನೆಯಿಂದ ಕೆಲಸ",
    },
    householdLabel: "ಮನೆಯಲ್ಲಿ ಯಾರಿದ್ದಾರೆ?",
    adults: "ವಯಸ್ಕರು",
    children: "ಮಕ್ಕಳು",
    elderly: "ಹಿರಿಯರು",
    pets: "ಸಾಕುಪ್ರಾಣಿಗಳು",
    medical: "ನಿರಂತರ ವೈದ್ಯಕೀಯ ಅಗತ್ಯಗಳು",
    basementVehicle: "ಬೇಸ್‌ಮೆಂಟ್‌ನಲ್ಲಿ ವಾಹನ",
    start: "ನನ್ನ ಮಳೆಗಾಲ ರಕ್ಷಣೆ ಪ್ರಾರಂಭಿಸಿ",
    searching: "ಹುಡುಕುತ್ತಿದೆ…",
    privacyNote:
      "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ಇರುತ್ತದೆ. ಹವಾಮಾನ ಸೇವೆಗಳಿಗೆ ಕೇವಲ ನಿರ್ದೇಶಾಂಕಗಳು ಹೋಗುತ್ತವೆ — ನಿಮ್ಮ ಹೆಸರು ಎಂದಿಗೂ ಇಲ್ಲ.",
  },
  dashboard: {
    riskNow: "ಮನೆಯ ಪ್ರವಾಹ ಅಪಾಯ",
    rainfall: "ಮಳೆಯ ಹೊರೆ",
    terrain: "ಭೂಪ್ರದೇಶ ದುರ್ಬಲತೆ",
    catchment: "ಜಲಾನಯನ ಸ್ಥಿತಿ",
    next24h: "ಮುಂದಿನ 24 ಗಂ",
    next72h: "ಮುಂದಿನ 72 ಗಂ",
    humidity: "ಆರ್ದ್ರತೆ",
    wind: "ಗಾಳಿ",
    temperature: "ತಾಪಮಾನ",
    hourlyTitle: "ಮುಂದಿನ 24 ಗಂಟೆಗಳ ಮಳೆ",
    dailyTitle: "4-ದಿನದ ಮುನ್ನೋಟ",
    nearestHotspot: "ಹತ್ತಿರದ ಪ್ರವಾಹ ತಾಣ",
    relativeElevation: "ಸುತ್ತಮುತ್ತಲಿಗೆ ಹೋಲಿಸಿದರೆ",
    riverDischarge: "ನದಿ ಹರಿವು",
    ofMedian: "90-ದಿನದ ಮಧ್ಯದ",
    phase: {
      before: "ಸಿದ್ಧರಾಗಿ — ಮಳೆ ಬರುತ್ತಿದೆ",
      during: "ಮಳೆ ಬರುತ್ತಿದೆ — ಎಚ್ಚರವಿರಿ",
      after: "ಚೇತರಿಕೆ — ಮಳೆಯ ನಂತರ",
    },
    levels: { low: "ಕಡಿಮೆ", moderate: "ಮಧ್ಯಮ", high: "ಹೆಚ್ಚು", severe: "ತೀವ್ರ" },
    refresh: "ರಿಫ್ರೆಶ್",
    editProfile: "ಪ್ರೊಫೈಲ್ ಬದಲಿಸಿ",
  },
  commute: {
    title: "ನಿಮ್ಮ ಪ್ರಯಾಣ — ಪ್ರವಾಹ ಡಿಜಿಟಲ್ ಟ್ವಿನ್",
    subtitle:
      "ನೈಜ ರಸ್ತೆ ಮಾರ್ಗ, ನೈಜ ಎತ್ತರದ ಮಾಹಿತಿ, ನೈಜ ಹಾಟ್‌ಸ್ಪಾಟ್ ದತ್ತಾಂಶ — ನೀರು ನಿಜವಾಗಿ ನಿಲ್ಲುವ ಜಾಗಗಳ ಬಣ್ಣದಲ್ಲಿ.",
    worstPoint: "ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ ಬಿಂದು",
    distance: "ದೂರ",
    duration: "ಸಾಮಾನ್ಯ ಸಮಯ",
    satellite: "NASA ಉಪಗ್ರಹ ಮಳೆ",
    hotspots: "ಪ್ರವಾಹ ತಾಣಗಳು",
    noWork: "ಪ್ರಯಾಣ ವಿಶ್ಲೇಷಣೆಗೆ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಕೆಲಸದ ಸ್ಥಳ ಸೇರಿಸಿ.",
    loading: "ನಿಮ್ಮ ಮಾರ್ಗದ ಪ್ರವಾಹ ಭೌತಶಾಸ್ತ್ರ ಲೆಕ್ಕಾಚಾರ…",
  },
  plan: {
    title: "ನಿಮ್ಮ 72-ಗಂಟೆಯ ಯೋಜನೆ",
    subtitle: "ಲೈವ್ ಡೇಟಾದಿಂದ ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕಾಗಿ ರಚಿಸಲಾಗಿದೆ — ಸಾಮಾನ್ಯ ಪಟ್ಟಿ ಅಲ್ಲ.",
    generate: "ನನ್ನ ಯೋಜನೆ ರಚಿಸಿ",
    regenerate: "ಮರು ರಚಿಸಿ",
    generating: "ನಿಮಗಾಗಿ ಆಕಾಶ ಓದುತ್ತಿದ್ದೇನೆ…",
    priorities: { critical: "ಅತಿ ಮುಖ್ಯ", important: "ಮುಖ್ಯ", "good-to-have": "ಇದ್ದರೆ ಒಳ್ಳೆಯದು" },
    windows: {
      now: "ಈಗ",
      "next-24h": "ಮುಂದಿನ 24 ಗಂ",
      "next-72h": "ಮುಂದಿನ 72 ಗಂ",
      "during-event": "ಮಳೆಯ ವೇಳೆ",
      "after-event": "ನಂತರ",
    },
    householdNotes: "ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕಾಗಿ",
    commuteAdvice: "ನಿಮ್ಮ ಪ್ರಯಾಣ",
    aiDisclaimer: "ಲೈವ್ ಡೇಟಾ ಆಧಾರಿತ AI ಮಾರ್ಗದರ್ಶನ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.",
  },
  checklist: {
    title: "ತುರ್ತು ಕಿಟ್ ಪಟ್ಟಿ",
    subtitle: "ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಹೊಂದಿಸಲಾಗಿದೆ — ಟಿಕ್‌ಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.",
    generate: "ನನ್ನ ಪಟ್ಟಿ ರಚಿಸಿ",
    generating: "ನಿಮ್ಮ ಕಿಟ್ ಸಿದ್ಧಪಡಿಸುತ್ತಿದ್ದೇನೆ…",
    progress: "ಸಿದ್ಧ",
    categories: {
      "water-food": "ನೀರು ಮತ್ತು ಆಹಾರ",
      "power-light": "ವಿದ್ಯುತ್ ಮತ್ತು ಬೆಳಕು",
      documents: "ದಾಖಲೆಗಳು",
      medical: "ವೈದ್ಯಕೀಯ",
      home: "ಮನೆ",
      vehicle: "ವಾಹನ",
      family: "ಕುಟುಂಬ",
    },
  },
  chat: {
    title: "ಮಿತ್ರನನ್ನು ಕೇಳಿ",
    placeholder: "“ಇಂದು ರಾತ್ರಿ ನನ್ನ ಕಾರು ಸರಿಸಬೇಕೇ?”",
    send: "ಕಳುಹಿಸಿ",
    thinking: "ಮಿತ್ರ ಲೈವ್ ಡೇಟಾ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾನೆ…",
    intro: "ನಿಮ್ಮ ಸ್ಥಳೀಯ ಅಪಾಯ ನನಗೆ ಕಾಣುತ್ತದೆ. ಇಂದು ರಾತ್ರಿ, ಪ್ರಯಾಣ, ಮನೆ — ಏನು ಬೇಕಾದರೂ ಕೇಳಿ.",
  },
  alerts: {
    title: "ನೈಜ-ಸಮಯದ ಎಚ್ಚರಿಕೆಗಳು",
    subtitle: "ಅಪಾಯ ಹೆಚ್ಚು/ತೀವ್ರಕ್ಕೆ ಏರಿದ ಕ್ಷಣ ಪುಶ್ ಅಧಿಸೂಚನೆ.",
    enable: "ಎಚ್ಚರಿಕೆ ಸಕ್ರಿಯಗೊಳಿಸಿ",
    enabled: "ಈ ಸಾಧನಕ್ಕೆ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯ",
    denied: "ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅಧಿಸೂಚನೆ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.",
    unsupported: "ಈ ಬ್ರೌಸರ್ ಪುಶ್ ಅಧಿಸೂಚನೆ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.",
    unconfigured: "ಬ್ರೌಸರ್ ಸೂಚನೆಗಳು ಇಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ; ಆ್ಯಪ್ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿರುತ್ತವೆ.",
  },
  briefing: {
    title: "ಇಂದಿನ ವೀಡಿಯೊ ಬ್ರೀಫಿಂಗ್",
    subtitle: "ಇಂದಿನ ನೈಜ ದತ್ತಾಂಶದಿಂದ ಲೈವ್ ಆಗಿ ರಚಿಸಿದ 20-ಸೆಕೆಂಡ್ ಬ್ರೀಫ್.",
  },
  helplines: { title: "ತುರ್ತು ಸಹಾಯವಾಣಿಗಳು" },
  footer: {
    dataSources:
      "ಲೈವ್ ಡೇಟಾ: Open-Meteo · Copernicus GLO-90 DEM · Copernicus GloFAS · NASA GPM IMERG · OpenStreetMap/OSRM · BBMP/KSNDMC ಪ್ರವಾಹ ದಾಖಲೆಗಳು",
  },
  errors: {
    generic: "ಲೈವ್ ಡೇಟಾ ಪಡೆಯುವಲ್ಲಿ ದೋಷ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    aiUnconfigured: "AI ವೈಶಿಷ್ಟ್ಯಗಳಿಗೆ ಸರ್ವರ್‌ನಲ್ಲಿ Gemini API ಕೀ ಬೇಕು.",
  },
};

const hi: Dictionary = {
  tagline: "मानसून के लिए आपका AI मित्र",
  onboarding: {
    title: "नमस्ते! मैं मित्र हूँ।",
    subtitle:
      "60 सेकंड का सेटअप — और मैं आपके घर, परिवार और आपके रास्ते के लिए आसमान और नालों पर नज़र रखूँगा।",
    nameLabel: "आपको क्या बुलाऊँ?",
    namePlaceholder: "आपका नाम",
    homeLabel: "घर कहाँ है?",
    homePlaceholder: "अपना इलाका खोजें — जैसे Indiranagar, HSR Layout…",
    workLabel: "आप कहाँ आते-जाते हैं?",
    workPlaceholder: "दफ़्तर / कॉलेज का इलाका (वैकल्पिक)",
    workSkip: "मैं यात्रा नहीं करता",
    dwellingLabel: "आपका घर…",
    dwellings: {
      "apartment-high": "अपार्टमेंट (दूसरी मंज़िल+)",
      "apartment-ground": "भूतल अपार्टमेंट",
      "independent-house": "स्वतंत्र मकान",
      "basement-parking": "बेसमेंट पार्किंग वाली इमारत",
    },
    commuteLabel: "आप आमतौर पर चलते हैं…",
    commutes: {
      "two-wheeler": "दोपहिया",
      car: "कार",
      "bus-metro": "बस / मेट्रो",
      walk: "पैदल",
      wfh: "घर से काम",
    },
    householdLabel: "घर में कौन-कौन हैं?",
    adults: "वयस्क",
    children: "बच्चे",
    elderly: "बुज़ुर्ग",
    pets: "पालतू जानवर",
    medical: "निरंतर चिकित्सा ज़रूरतें",
    basementVehicle: "बेसमेंट में वाहन",
    start: "मेरा मानसून सुरक्षित करें",
    searching: "खोज रहा है…",
    privacyNote:
      "आपकी प्रोफ़ाइल इसी ब्राउज़र में रहती है। मौसम सेवाओं को केवल निर्देशांक जाते हैं — आपका नाम कभी नहीं।",
  },
  dashboard: {
    riskNow: "घर पर बाढ़ का जोखिम",
    rainfall: "वर्षा भार",
    terrain: "भू-भाग संवेदनशीलता",
    catchment: "जलग्रहण स्थिति",
    next24h: "अगले 24 घं",
    next72h: "अगले 72 घं",
    humidity: "नमी",
    wind: "हवा",
    temperature: "तापमान",
    hourlyTitle: "अगले 24 घंटे की बारिश",
    dailyTitle: "4-दिन का पूर्वानुमान",
    nearestHotspot: "निकटतम बाढ़ हॉटस्पॉट",
    relativeElevation: "आस-पास की तुलना में",
    riverDischarge: "नदी प्रवाह",
    ofMedian: "90-दिन के माध्यिका का",
    phase: {
      before: "तैयारी करें — बारिश आ रही है",
      during: "बारिश हो रही है — सतर्क रहें",
      after: "बहाली — बारिश के बाद",
    },
    levels: { low: "कम", moderate: "मध्यम", high: "उच्च", severe: "गंभीर" },
    refresh: "रिफ्रेश",
    editProfile: "प्रोफ़ाइल बदलें",
  },
  commute: {
    title: "आपका सफ़र — बाढ़ डिजिटल ट्विन",
    subtitle:
      "असली सड़क मार्ग, असली ऊँचाई प्रोफ़ाइल, असली हॉटस्पॉट डेटा — उन जगहों के रंग में जहाँ पानी वाकई भरेगा।",
    worstPoint: "सबसे खतरनाक बिंदु",
    distance: "दूरी",
    duration: "सामान्य समय",
    satellite: "NASA उपग्रह वर्षा",
    hotspots: "बाढ़ हॉटस्पॉट",
    noWork: "सफ़र विश्लेषण के लिए प्रोफ़ाइल में कार्यस्थल जोड़ें।",
    loading: "आपके मार्ग की बाढ़ भौतिकी की गणना…",
  },
  plan: {
    title: "आपकी 72-घंटे की योजना",
    subtitle: "लाइव डेटा से आपके परिवार के लिए बनाई गई — कोई generic सूची नहीं।",
    generate: "मेरी योजना बनाएं",
    regenerate: "फिर से बनाएं",
    generating: "आपके लिए आसमान पढ़ रहा हूँ…",
    priorities: { critical: "अति आवश्यक", important: "महत्वपूर्ण", "good-to-have": "अच्छा रहेगा" },
    windows: {
      now: "अभी",
      "next-24h": "अगले 24 घं",
      "next-72h": "अगले 72 घं",
      "during-event": "बारिश के दौरान",
      "after-event": "बाद में",
    },
    householdNotes: "आपके परिवार के लिए",
    commuteAdvice: "आपका सफ़र",
    aiDisclaimer: "लाइव डेटा पर आधारित AI मार्गदर्शन। आपात स्थिति में हेल्पलाइन पर कॉल करें।",
  },
  checklist: {
    title: "आपातकालीन किट चेकलिस्ट",
    subtitle: "आपके परिवार के अनुसार — टिक इसी डिवाइस पर सहेजे जाते हैं।",
    generate: "मेरी चेकलिस्ट बनाएं",
    generating: "आपकी किट तैयार हो रही है…",
    progress: "तैयार",
    categories: {
      "water-food": "पानी और भोजन",
      "power-light": "बिजली और रोशनी",
      documents: "दस्तावेज़",
      medical: "चिकित्सा",
      home: "घर",
      vehicle: "वाहन",
      family: "परिवार",
    },
  },
  chat: {
    title: "मित्र से पूछें",
    placeholder: "“क्या आज रात कार हटा दूँ?”",
    send: "भेजें",
    thinking: "मित्र लाइव डेटा देख रहा है…",
    intro: "मुझे आपका लाइव स्थानीय जोखिम दिखता है। आज रात, सफ़र या घर — कुछ भी पूछें।",
  },
  alerts: {
    title: "रियल-टाइम अलर्ट",
    subtitle: "जोखिम उच्च/गंभीर होते ही पुश सूचना।",
    enable: "अलर्ट चालू करें",
    enabled: "इस डिवाइस पर अलर्ट सक्रिय",
    denied: "ब्राउज़र सेटिंग्स में सूचनाएं अवरुद्ध हैं।",
    unsupported: "यह ब्राउज़र पुश सूचनाओं का समर्थन नहीं करता।",
    unconfigured: "ब्राउज़र सूचनाएँ यहाँ उपलब्ध नहीं हैं; इन-ऐप अलर्ट सक्रिय रहेंगे।",
  },
  briefing: {
    title: "आज की वीडियो ब्रीफिंग",
    subtitle: "आज के असली डेटा से लाइव बनाई गई 20-सेकंड की ब्रीफ।",
  },
  helplines: { title: "आपातकालीन हेल्पलाइन" },
  footer: {
    dataSources:
      "लाइव डेटा: Open-Meteo · Copernicus GLO-90 DEM · Copernicus GloFAS · NASA GPM IMERG · OpenStreetMap/OSRM · BBMP/KSNDMC बाढ़ रिकॉर्ड",
  },
  errors: {
    generic: "लाइव डेटा लाने में समस्या हुई। कृपया पुनः प्रयास करें।",
    aiUnconfigured: "AI सुविधाओं के लिए सर्वर पर Gemini API कुंजी चाहिए।",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { en, kn, hi };
