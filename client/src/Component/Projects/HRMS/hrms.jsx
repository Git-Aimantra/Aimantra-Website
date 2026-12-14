import { ButtonLink, Eyebrow, TextLink, usePageMeta } from "../../../ui/kit";
import Reveal from "../../../ui/Reveal";
import { BrowserFrame, PhoneFrame } from "../../../ui/Media";
import { byId } from "../../../data/work";
import "../../../screens/Home/home.css";
import "./hrms.css";

const P = byId.hrms;

const MODULES = [
  { title: "Employee self-service", text: "Employees manage their profile, leave requests, documents and payslips without waiting on HR." },
  { title: "Time & attendance", text: "Check-ins, shifts and overtime recorded in one place, with attendance reports ready when payroll runs." },
  { title: "Leave workflows", text: "Requests, approvals and balances follow the company's own policy instead of a spreadsheet." },
  { title: "Payroll processing", text: "Payroll computed from attendance and leave, with an audit trail behind every change." },
  { title: "Recruitment & onboarding", text: "Applicants tracked through screening and interviews, then onboarded straight into employee records." },
  { title: "Reporting & access", text: "Dashboards and reports for HR and managers, with role-based access to sensitive records." },
];

export default function HRMSPage() {
  usePageMeta(
    "CIPL HRMS",
    "CIPL HRMS by AiMantra: employee records, attendance, leave and payroll workflows in one secure, role-based system."
  );
  return (
    <main id="main" className="hrms">
      <section className="hr-hero tone-night grain" data-tone="dark" aria-labelledby="hr-title">
        <div className="wrap">
          <Reveal>
            <p className="hr-crumb">
              <TextLink to="/projects" muted>
                Projects
              </TextLink>
              <span aria-hidden="true">/</span>
              <span>CIPL HRMS</span>
            </p>
          </Reveal>
          <div className="hr-hero__grid">
            <div>
              <Reveal delay={1}>
                <Eyebrow>{P.sector}</Eyebrow>
              </Reveal>
              <Reveal delay={2}>
                <h1 id="hr-title" className="t-h1 hr-hero__title">
                  Human Resource <span className="t-soft">Management System</span>
                </h1>
              </Reveal>
            </div>
            <Reveal delay={3} className="hr-hero__lead">
              <p className="t-lead">{P.summary}</p>
              <div className="hr-hero__cta">
                <ButtonLink href={P.url}>Open the portal</ButtonLink>
                <ButtonLink to="/contact" variant="ghost">
                  Talk to us about HR software
                </ButtonLink>
              </div>
            </Reveal>
          </div>
          <div className="hr-stage">
            <Reveal mask className="hr-stage__main">
              <BrowserFrame url={P.host} src={P.desktop} alt={P.alt} eager light />
            </Reveal>
            <Reveal mask delay={2} className="hr-stage__phone">
              <PhoneFrame src={P.mobile} alt={P.mobileAlt} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section hr-facts" aria-label="Project facts">
        <div className="wrap">
          <dl className="hr-facts__grid">
            <div>
              <dt>Client</dt>
              <dd>CIPL team</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{P.type}</dd>
            </div>
            <div>
              <dt>What we did</dt>
              <dd>{P.services.join(", ")}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className="chip chip--live">Live at {P.host}</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section hr-story" aria-labelledby="hr-story-title">
        <div className="wrap hr-story__grid">
          <Reveal className="hr-story__label">
            <Eyebrow index="01">The brief</Eyebrow>
          </Reveal>
          <div className="hr-story__main">
            <Reveal>
              <h2 id="hr-story-title" className="hr-story__statement">
                One secure place for the work HR does every day: who works here, who is in today, who is on leave and
                what everyone is paid.
              </h2>
            </Reveal>
            <div className="hr-story__cols">
              <Reveal as="p" delay={1}>
                Employee records, attendance, leave and payroll tend to live in different files owned by different
                people. CIPL HRMS brings them into one system, so each step uses the same, current information.
              </Reveal>
              <Reveal as="p" delay={2}>
                Access is role-based: employees see their own records, managers see their teams, and HR sees what it
                needs to run payroll. The working screens hold personal data, which is why we only show the sign-in
                here.
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="section hr-modules tone-paper2" aria-labelledby="hr-mod-title">
        <div className="wrap">
          <header className="shead">
            <Reveal className="shead__label">
              <Eyebrow index="02">Modules</Eyebrow>
            </Reveal>
            <Reveal delay={1} className="shead__title">
              <h2 id="hr-mod-title" className="t-h2">
                Everything HR runs on, connected.
              </h2>
            </Reveal>
          </header>
          <ol className="hr-mod__grid">
            {MODULES.map((m, i) => (
              <Reveal as="li" key={m.title} delay={i % 3} className="hr-mod card-fx">
                <span className="hr-mod__n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
