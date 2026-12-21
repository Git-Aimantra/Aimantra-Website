// Central site configuration. Override any value with a REACT_APP_* variable
// in .env (see .env.example) — nothing here needs a code change to update.

export const SITE = {
  name: "AI Mantra",
  email: process.env.REACT_APP_CONTACT_EMAIL || "services@aimantra.co",
  phone: process.env.REACT_APP_CONTACT_PHONE || "+91 88002 42621",
  phoneHref: (process.env.REACT_APP_CONTACT_PHONE || "+91 88002 42621").replace(/[^+\d]/g, ""),
  address: "Ocus Medley, Saptagon Office, 9th Floor",
  // Ocus Medley, Sector 99, Gurugram — used so the map pin lands on the building.
  mapLat: 28.466706,
  mapLng: 76.969539,
  mapsUrl:
    process.env.REACT_APP_MAPS_URL ||
    "https://www.google.com/maps/search/?api=1&query=28.466706%2C76.969539",
};

// Social links only render when a URL is configured, so there are no dead "#" icons.
export const SOCIAL = {
  facebook: process.env.REACT_APP_FACEBOOK_URL || "",
  twitter: process.env.REACT_APP_TWITTER_URL || "",
  linkedin: process.env.REACT_APP_LINKEDIN_URL || "",
  instagram: process.env.REACT_APP_INSTAGRAM_URL || "",
};

// NOTE: this is a client-side gate only (the password ships in the JS bundle).
// It hides the admin UI from casual visitors; real protection must be enforced
// by the backend on the write endpoints.
export const ADMIN_PASSWORD = process.env.REACT_APP_ADMIN_PASSWORD || "aimantra123";
