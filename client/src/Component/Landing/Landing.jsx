import HomeHero from "../../screens/Home/HomeHero";
import Statement from "../../screens/Home/Statement";
import Work from "../../screens/Home/Work";
import ServicesOverview from "../../screens/Services/ServicesOverview";
import Industries from "../../screens/Home/Industries";
import Leadership from "../../screens/Home/Leadership";
import Capabilities from "../../screens/Home/Capabilities";
import Faq from "../../screens/Home/Faq";
import { usePageMeta } from "../../ui/kit";
import { useSection } from "../../data/content";
import { sectionShown } from "../../data/visibility";
import "../../screens/Home/home.css";

const DESCRIPTION =
  "AI Mantra, a CivilMantra product, is the operating system for infrastructure consultancies: business development, DPR and design, people, finance and site execution on one platform, from the first opportunity to the final reimbursement.";

/* Numbered blocks after the hero, in page order. Admin -> Content -> Homepage layout can hide any of them. */
const BLOCKS = [
  { flag: "showServices", section: "servicesOverview", C: ServicesOverview },
  { flag: "showIndustries", section: "industries", C: Industries },
  { flag: "showFounder", section: "founder", C: Leadership },
  { flag: "showDifference", section: "difference", C: Capabilities },
  { flag: "showFaq", section: "faq", C: Faq },
];

export default function Landing() {
  usePageMeta(null, DESCRIPTION, "home");
  const layout = useSection("homepage");
  const statement = useSection("statement");
  const projects = useSection("projects");
  const servicesOverview = useSection("servicesOverview");
  const industries = useSection("industries");
  const founder = useSection("founder");
  const difference = useSection("difference");
  const faq = useSection("faq");
  const bySection = { statement, projects, servicesOverview, industries, founder, difference, faq };
  const on = (flag) => (flag === "showFounder" ? layout[flag] === true : layout[flag] !== false);
  const layoutOn = sectionShown(layout);
  const shown = (flag, section) => layoutOn && on(flag) && sectionShown(bySection[section]);
  // Statement and Our work carry their own fixed numbers (01, 02); the rest follow on from 03.
  let n = 2;
  return (
    <main id="main" className="home">
      <HomeHero />
      {shown("showStatement", "statement") && <Statement />}
      {shown("showWork", "projects") && <Work />}
      {BLOCKS.filter((b) => shown(b.flag, b.section)).map(({ flag, C }) => {
        n += 1;
        return <C key={flag} index={String(n).padStart(2, "0")} />;
      })}
    </main>
  );
}
