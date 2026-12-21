/**
 * Inline SVG art for the Services page. Line drawings in currentColor plus an
 * accent (var(--acc)), so each service has its own mark without new colours.
 * Hover motion lives in services.css (.svx-art *).
 */

const base = {
  viewBox: "0 0 120 88",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": "true",
  focusable: "false",
};

function Web() {
  return (
    <svg {...base} className="svx-art svx-art--web">
      <rect x="6" y="8" width="108" height="72" rx="8" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.5" />
      <path d="M6 22h108" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.5" />
      <circle cx="15" cy="15" r="2" fill="currentColor" fillOpacity=".3" />
      <circle cx="22" cy="15" r="2" fill="currentColor" fillOpacity=".3" />
      <circle cx="29" cy="15" r="2" fill="currentColor" fillOpacity=".3" />
      <rect className="svx-a1" x="16" y="32" width="46" height="6" rx="3" fill="var(--acc)" />
      <rect className="svx-a2" x="16" y="43" width="34" height="4" rx="2" fill="currentColor" fillOpacity=".22" />
      <rect className="svx-a2" x="16" y="51" width="40" height="4" rx="2" fill="currentColor" fillOpacity=".22" />
      <rect className="svx-a3" x="16" y="62" width="22" height="9" rx="4.5" stroke="var(--acc)" strokeWidth="1.5" />
      <rect className="svx-a4" x="72" y="32" width="32" height="39" rx="5" fill="var(--acc)" fillOpacity=".12" stroke="var(--acc)" strokeOpacity=".5" strokeWidth="1.2" />
      <path className="svx-a4" d="M76 64l8-10 6 6 5-7 6 11" stroke="var(--acc)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function Apps() {
  return (
    <svg {...base} className="svx-art svx-art--apps">
      <rect x="6" y="8" width="108" height="72" rx="8" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.5" />
      <path d="M30 8v72" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" />
      <rect x="12" y="18" width="12" height="3" rx="1.5" fill="var(--acc)" />
      <rect x="12" y="27" width="12" height="3" rx="1.5" fill="currentColor" fillOpacity=".22" />
      <rect x="12" y="36" width="12" height="3" rx="1.5" fill="currentColor" fillOpacity=".22" />
      <rect className="svx-a1" x="38" y="17" width="22" height="16" rx="3" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.2" />
      <rect className="svx-a1" x="64" y="17" width="22" height="16" rx="3" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.2" />
      <rect className="svx-a1" x="90" y="17" width="16" height="16" rx="3" fill="var(--acc)" fillOpacity=".16" stroke="var(--acc)" strokeOpacity=".6" strokeWidth="1.2" />
      <rect className="svx-bar" x="40" y="60" width="7" height="12" rx="1.5" fill="var(--acc)" fillOpacity=".45" />
      <rect className="svx-bar" x="51" y="52" width="7" height="20" rx="1.5" fill="var(--acc)" fillOpacity=".6" />
      <rect className="svx-bar" x="62" y="56" width="7" height="16" rx="1.5" fill="var(--acc)" fillOpacity=".45" />
      <rect className="svx-bar" x="73" y="44" width="7" height="28" rx="1.5" fill="var(--acc)" />
      <path className="svx-a3" d="M86 70c6-2 9-14 20-22" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" />
      <circle className="svx-a3" cx="106" cy="48" r="2.5" fill="var(--acc)" />
    </svg>
  );
}

function Mobile() {
  return (
    <svg {...base} className="svx-art svx-art--mobile">
      <rect className="svx-a4" x="60" y="14" width="34" height="64" rx="8" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" />
      <rect x="36" y="6" width="38" height="76" rx="9" fill="var(--surface)" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.5" />
      <rect x="49" y="11" width="12" height="3" rx="1.5" fill="currentColor" fillOpacity=".25" />
      <rect className="svx-a1" x="42" y="22" width="26" height="16" rx="4" fill="var(--acc)" fillOpacity=".16" stroke="var(--acc)" strokeOpacity=".55" strokeWidth="1.2" />
      <rect className="svx-a2" x="42" y="43" width="20" height="3.5" rx="1.75" fill="currentColor" fillOpacity=".24" />
      <rect className="svx-a2" x="42" y="50" width="25" height="3.5" rx="1.75" fill="currentColor" fillOpacity=".24" />
      <rect className="svx-a3" x="42" y="64" width="26" height="9" rx="4.5" fill="var(--acc)" />
      <g className="svx-ping">
        <circle cx="26" cy="26" r="9" stroke="var(--acc)" strokeOpacity=".55" strokeWidth="1.3" />
        <path d="M22.5 26.5l2.5 2.5 4.5-5" stroke="var(--acc)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path className="svx-ping" d="M14 58c3-3 9-3 12 0M18 62c1.5-1.4 2.5-1.4 4 0" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function Software() {
  return (
    <svg {...base} className="svx-art svx-art--software">
      <path className="svx-wire" d="M33 26h22M65 26h22M33 62h22M65 62h22M28 31v26M92 31v26M60 31v26" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.4" strokeDasharray="3 3" />
      <rect className="svx-a1" x="14" y="16" width="26" height="20" rx="5" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.4" />
      <rect className="svx-core" x="47" y="14" width="26" height="24" rx="5" fill="var(--acc)" fillOpacity=".14" stroke="var(--acc)" strokeWidth="1.5" />
      <rect className="svx-a1" x="80" y="16" width="26" height="20" rx="5" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.4" />
      <rect className="svx-a3" x="14" y="52" width="26" height="20" rx="5" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.4" />
      <rect className="svx-a3" x="47" y="50" width="26" height="24" rx="5" stroke="currentColor" strokeOpacity=".34" strokeWidth="1.4" />
      <rect className="svx-a3" x="80" y="52" width="26" height="20" rx="5" fill="var(--acc)" fillOpacity=".9" />
      <path d="M55 26h10M60 21v10" stroke="var(--acc)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M86 62l3 3 6-6" stroke="var(--surface)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ART = { web: Web, apps: Apps, mobile: Mobile, software: Software };

export default function ServiceArt({ kind }) {
  const Cmp = ART[kind] || Web;
  return <Cmp />;
}

/** Small 24px line icons for the "why" pillars and value rows. */
const ICONS = {
  quality: <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3zM8.5 12l2.5 2.5 4.5-5" />,
  innovation: <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0012 3z" />,
  business: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  scale: <path d="M4 15l4-4 4 4 8-8M14 7h6v6" />,
  partner: <path d="M8 12l3 3 5-5M12 21a9 9 0 110-18 9 9 0 010 18z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

export function LineIcon({ name, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name] || ICONS.check}
    </svg>
  );
}
