/**
 * Careers page fallbacks and form options.
 *
 * Live openings come from the CMS (Admin → Content → Careers) via GET /api/content.
 * OPENINGS is only a static fallback when the API is unreachable. Leave it empty
 * in normal use: the Careers page then shows "no current openings" until content loads.
 *
 * Opening shape used by JobCard:
 *
 *   {
 *     id: "frontend-engineer",
 *     title: "Frontend Engineer",
 *     department: "Engineering",
 *     experience: "2–4 years",
 *     type: "Full-time · Hybrid",
 *     location: "Gurugram (on-site)",
 *     description: "One or two sentences about the work.",
 *   },
 */
export const OPENINGS = [];

/** Choices for "Position of interest" in the general application. */
export const POSITION_OPTIONS = [
  "Frontend development",
  "Backend development",
  "Full-stack development",
  "Mobile app development",
  "UI/UX design",
  "Applied AI / data",
  "Quality assurance",
  "Project / product management",
  "Internship",
  "Other",
];

/** Choices for "Experience" in the general application. */
export const EXPERIENCE_OPTIONS = [
  "Student / fresher",
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–8 years",
  "8+ years",
];
