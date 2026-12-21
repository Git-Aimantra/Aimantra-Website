import { useEffect } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "../navigation";
import { useSection } from "../data/content";

export function Arrow({ up = false, size = 16 }) {
  const Icon = up ? ArrowUpRight : ArrowRight;
  return <Icon size={size} strokeWidth={2} className={`btn__arrow${up ? " btn__arrow--up" : ""}`} aria-hidden="true" />;
}

/** Internal route or external URL, styled as a button. */
export function ButtonLink({ to, href, variant = "", size = "", children, external, className = "", ...rest }) {
  const cls = `btn ${variant ? `btn--${variant}` : ""} ${size ? `btn--${size}` : ""} ${className}`.replace(/\s+/g, " ").trim();
  const dest = to || href;
  const isExternal = external ?? /^https?:/i.test(dest || "");
  if (isExternal) {
    return (
      <a className={cls} href={dest} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <Arrow up />
      </a>
    );
  }
  if (dest && dest.startsWith("#")) {
    return (
      <a className={cls} href={dest} {...rest}>
        {children}
        <Arrow />
      </a>
    );
  }
  return (
    <Link className={cls} to={dest} {...rest}>
      {children}
      <Arrow />
    </Link>
  );
}

export function TextLink({ to, href, children, muted = false, className = "", ...rest }) {
  const dest = to || href;
  const cls = `tlink ${muted ? "tlink--muted" : ""} ${className}`.trim();
  if (/^https?:/i.test(dest || "")) {
    return (
      <a className={cls} href={dest} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <Arrow up size={15} />
      </a>
    );
  }
  if (dest && (dest.startsWith("#") || dest.startsWith("mailto:") || dest.startsWith("tel:"))) {
    return (
      <a className={cls} href={dest} {...rest}>
        {children}
        <Arrow size={15} />
      </a>
    );
  }
  return (
    <Link className={cls} to={dest} {...rest}>
      {children}
      <Arrow size={15} />
    </Link>
  );
}

/** Numbered section label, e.g. "01 / Selected work". */
export function Eyebrow({ index, children, as: Tag = "p", className = "" }) {
  return (
    <Tag className={`eyebrow ${className}`.trim()}>
      {index && <b>{index}</b>}
      {index && <span aria-hidden="true">/</span>}
      <span>{children}</span>
    </Tag>
  );
}

const SITE_NAME = "AiMantra";

function setMeta(selector, attr, key, value) {
  let el = document.head.querySelector(selector);
  const created = !el;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  const previous = el.getAttribute("content");
  el.setAttribute("content", value);
  return () => (created ? el.remove() : el.setAttribute("content", previous || ""));
}

/** Per-page <title> and description for SEO and sharing. */
export function usePageMeta(defaultTitle, defaultDescription, pageKey) {
  /* Admin -> Content -> SEO can override the title and description of each page. */
  const seo = useSection("seo");
  const override = (pageKey && seo.pages && seo.pages[pageKey]) || {};
  const title = (override.title || "").trim() || defaultTitle;
  const description = (override.description || "").trim() || defaultDescription;
  const siteName = (seo.siteName || "").trim() || SITE_NAME;
  const homeTitle = (seo.homeTitle || "").trim() || `${siteName} | The Operating System for Infrastructure Consultancies`;
  useEffect(() => {
    const prev = document.title;
    const full = title ? `${title} | ${siteName}` : homeTitle;
    document.title = full;
    const undo = description
      ? [
          setMeta('meta[name="description"]', "name", "description", description),
          setMeta('meta[property="og:title"]', "property", "og:title", full),
          setMeta('meta[property="og:description"]', "property", "og:description", description),
        ]
      : [];
    return () => {
      document.title = prev;
      undo.forEach((fn) => fn());
    };
  }, [title, description, siteName, homeTitle]);
}
