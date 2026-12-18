// Central site configuration. Override any value with a REACT_APP_* variable
// in .env (see .env.example) — nothing here needs a code change to update.

export const SITE = {
  name: "AI Mantra",
  email: process.env.REACT_APP_CONTACT_EMAIL || "services@aimantra.co",
  phone: process.env.REACT_APP_CONTACT_PHONE || "+91 88002 42621",
  phoneHref: (process.env.REACT_APP_CONTACT_PHONE || "+91 88002 42621").replace(/[^+\d]/g, ""),
  address: "Gurugram, Haryana, India",
  mapsUrl:
    process.env.REACT_APP_MAPS_URL ||
    "https://www.google.com/maps/search/?api=1&query=Gurugram%2C+Haryana%2C+India",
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
