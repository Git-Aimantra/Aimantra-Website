import { SITE } from "../config";
import { Link } from "../navigation";
import { Eyebrow, usePageMeta } from "../ui/kit";
import "./pages.css";

// Starter legal copy. Have it reviewed by counsel and adapt it to how the
// business actually collects and uses data before relying on it.
const PAGES = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["Information we collect", "We collect the details you submit through our contact, newsletter and career forms (such as name, email, phone number, company and resume files), along with basic technical data such as browser type and pages visited."],
      ["How we use it", "We use this information to respond to enquiries, process job applications, improve our website and services, and send updates you have asked for. We do not sell your personal information."],
      ["Sharing", "We share data only with service providers who help us operate the website and our business, or where required by law."],
      ["Retention & your rights", "We keep information only as long as needed for the purposes above. You may request access, correction or deletion of your personal data at any time."],
      ["Contact", `Questions about this policy? Email ${SITE.email}.`],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      ["Use of this website", "By using this website you agree to use it lawfully and not to interfere with its operation or attempt to access areas you are not authorised to use."],
      ["Intellectual property", `All content, logos and designs on this website belong to ${SITE.name} or its licensors and may not be reproduced without permission.`],
      ["No warranty", "The website and its content are provided “as is”. We make reasonable efforts to keep information accurate but do not guarantee it is complete or current."],
      ["Limitation of liability", `To the extent permitted by law, ${SITE.name} is not liable for losses arising from use of this website.`],
      ["Contact", `Questions about these terms? Email ${SITE.email}.`],
    ],
  },
  cookies: {
    title: "Cookie Policy",
    sections: [
      ["What are cookies", "Cookies and similar technologies are small files stored on your device that help a website remember your preferences and understand how it is used."],
      ["How we use them", "This website uses essential storage (for example to remember theme or an admin session) and Google Tag Manager / analytics cookies to understand how the site is used (pages visited, approximate location, and referral source). We do not use advertising cookies to sell ads."],
      ["Managing cookies", "You can clear or block cookies at any time through your browser settings."],
      ["Contact", `Questions? Email ${SITE.email}.`],
    ],
  },
};

const NAV = [
  ["privacy", "/privacy", "Privacy Policy"],
  ["terms", "/terms", "Terms of Service"],
  ["cookies", "/cookies", "Cookie Policy"],
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function Legal({ kind = "privacy" }) {
  const page = PAGES[kind] || PAGES.privacy;
  usePageMeta(page.title, `${page.title} for the AiMantra website.`);
  return (
    <main id="main" className="legal page-top">
      <div className="wrap legal__grid">
        <aside className="legal__side">
          <Eyebrow>Legal</Eyebrow>
          <nav aria-label="Legal pages" className="legal__nav">
            {NAV.map(([k, to, label]) => (
              <Link key={k} to={to} aria-current={k === kind ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <nav aria-label="On this page" className="legal__toc">
            <p>On this page</p>
            {page.sections.map(([heading]) => (
              <a key={heading} href={`#${slug(heading)}`}>
                {heading}
              </a>
            ))}
          </nav>
        </aside>
        <article className="legal__doc">
          <header className="legal__head">
            <h1 className="t-h1">{page.title}</h1>
            <p className="legal__date">Last updated: {new Date().getFullYear()}</p>
          </header>
          {page.sections.map(([heading, text], i) => (
            <section key={heading} id={slug(heading)} className="legal__sec">
              <span className="legal__n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2>{heading}</h2>
                <p>{text}</p>
              </div>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
