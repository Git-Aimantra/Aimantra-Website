import { useEffect, useRef } from "react";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { asset } from "../../ui/asset";
import { Link, useLocation } from "../../navigation";
import { useCmsProjectMap, useCmsSite, useContent, useSection } from "../../data/cms";
import { FOOTER as FOOTER_DEFAULT } from "../../data/sections";
import { pathVisible, projectIdFromPath } from "../../data/visibility";
import { Arrow } from "../../ui/kit";
import { goToForm } from "../../screens/Contact/contactData";
import { scrollToElement } from "../../ui/observe";
import { trackCta } from "../../analytics/tracker";
import "./footer.css";

/* Link groups, legal links and CTA: Admin -> Content -> Footer (defaults in data/sections.js). */


export default function Footer() {
  const { pathname } = useLocation();
  const site = useCmsSite();
  const content = useSection("footer");
  const { sections } = useContent();
  const { byId: visibleProjects } = useCmsProjectMap();
  const GROUPS = (Array.isArray(content.groups) ? content.groups : FOOTER_DEFAULT.groups).map((group) => ({
    ...group,
    links: (group.links || []).filter((l) => {
      if (!l || !pathVisible(l.to, sections, visibleProjects)) return false;
      const id = projectIdFromPath(l.to);
      return !id || Boolean(visibleProjects[id]);
    }),
  }));
  const LEGAL = (Array.isArray(content.legal) ? content.legal : FOOTER_DEFAULT.legal).filter((l) => pathVisible(l && l.to, sections));
  const SOCIAL = site.social || {};
  const SOCIALS = [
    { Icon: Linkedin, href: SOCIAL.linkedin, label: "LinkedIn" },
    { Icon: Twitter, href: SOCIAL.twitter, label: "Twitter" },
    { Icon: Instagram, href: SOCIAL.instagram, label: "Instagram" },
    { Icon: Facebook, href: SOCIAL.facebook, label: "Facebook" },
  ].filter((s) => s.href);

  const studioLine =
    content.studioLine ||
    "The operating system for infrastructure consultancies.";
  const secondaryTarget =
    (content.secondaryTo || "/projects") === "/projects"
      ? "/projects#work"
      : content.secondaryTo;
  const markRef = useRef(null);

  useEffect(() => {
    const el = markRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      el?.classList.add("is-spin");
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle("is-spin", !!entry.isIntersecting);
      },
      { rootMargin: "80px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer className="footer tone-deep grain" data-tone="dark">
      <div className="footer__aura" aria-hidden="true" />
      <div className="wrap footer__inner">
        <div className="footer__stage">
          <div className="footer__studio">
            <Link to="/" className="footer__logo" aria-label="AiMantra, home">
              <picture>
                <source type="image/webp" srcSet={asset("/logo-horizontal.webp")} />
                <img
                  src={asset("/logo-horizontal.png")}
                  alt="AiMantra"
                  width="1037"
                  height="193"
                  decoding="async"
                />
              </picture>
            </Link>
            <p className="footer__studio-line">{studioLine}</p>
            <div className="footer__contact">
              {site.email && (
                <a className="footer__chip" href={`mailto:${site.email}`} data-track-loc="footer">
                  <Mail size={14} aria-hidden="true" />
                  <span>{site.email}</span>
                </a>
              )}
              {site.phone && (
                <a className="footer__chip" href={`tel:${site.phoneHref || site.phone}`} data-track-loc="footer">
                  <Phone size={14} aria-hidden="true" />
                  <span>{site.phone}</span>
                </a>
              )}
              {site.address && (
                site.mapsUrl ? (
                  <a
                    className="footer__chip"
                    href={site.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin size={14} aria-hidden="true" />
                    <span>{site.address}</span>
                  </a>
                ) : (
                  <span className="footer__chip">
                    <MapPin size={14} aria-hidden="true" />
                    <span>{site.address}</span>
                  </span>
                )
              )}
            </div>
            {SOCIALS.length > 0 && (
              <div className="footer__social footer__social--studio">
                {SOCIALS.map(({ Icon, href, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Icon size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="footer__cols">
            {GROUPS.map((group) => (
              <nav key={group.label} className="footer__nav" aria-label={group.label}>
                <h2 className="footer__h">{group.label}</h2>
                <ul>
                  {(group.links || []).map((l) => (
                    <li key={l.label + l.to}>
                      <Link className="footer__link" to={l.to}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <aside className="footer__cta">
            <p className="footer__cta-kicker">{content.ctaKicker || "Engage"}</p>
            <h2 className="footer__cta-title">{content.ctaTitle}</h2>
            <p className="footer__cta-text">{content.ctaText}</p>
            <div className="footer__cta-actions">
              {pathVisible("/contact", sections) && (
              <Link
                className="btn btn--sm"
                to="/contact#inquiry"
                onClick={(e) => {
                  trackCta(content.ctaButton || "Request a demo", "footer");
                  if (pathname === "/contact") goToForm(e);
                }}
              >
                {content.ctaButton} <Arrow size={15} />
              </Link>
              )}
              {content.secondaryLabel && pathVisible(secondaryTarget, sections, visibleProjects) && (
                <Link
                  className="footer__ghost"
                  to={secondaryTarget}
                  onClick={(e) => {
                    trackCta(content.secondaryLabel, "footer");
                    const [toPath, toHash] = String(secondaryTarget).split("#");
                    if ((toPath || "/") === pathname) {
                      e.preventDefault();
                      const el = toHash ? document.getElementById(toHash) : null;
                      if (el) scrollToElement(el, true);
                      else window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  {content.secondaryLabel}
                </Link>
              )}
            </div>
          </aside>
        </div>

        <div className="footer__brand" aria-hidden="true">
          <picture>
            <source type="image/webp" srcSet={asset("/logo-mark.webp")} />
            <img
              ref={markRef}
              className="footer__mark"
              src={asset("/logo-mark.png")}
              alt=""
              width="218"
              height="218"
              decoding="async"
            />
          </picture>
          <img
            className="footer__watermark"
            src={asset("/logo-wordmark.png")}
            alt=""
            width="1200"
            height="240"
            decoding="async"
          />
        </div>

        <div className="footer__bottom">
          <p className="footer__copy">
            © {new Date().getFullYear()} {content.copyrightName || site.name || "AiMantra"}
            {site.tagline ? <span className="footer__tag">{site.tagline}</span> : null}
          </p>
          <nav aria-label="Legal" className="footer__legal">
            {LEGAL.map((l) => (
              <Link key={l.to} to={l.to} className="footer__legal-link">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
