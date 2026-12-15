import HomeHero from "../../screens/Home/HomeHero";
import Statement from "../../screens/Home/Statement";
import Work from "../../screens/Home/Work";
<<<<<<< HEAD
import ServicesExplorer from "../../screens/Home/ServicesExplorer";
=======
import ServicesOverview from "../../screens/Services/ServicesOverview";
>>>>>>> 8044a4bb3a564845f1b3cd59da8e218d206d1439
import Industries from "../../screens/Home/Industries";
import Leadership from "../../screens/Home/Leadership";
import Capabilities from "../../screens/Home/Capabilities";
import Faq from "../../screens/Home/Faq";
import { usePageMeta } from "../../ui/kit";
import { useSection } from "../../data/content";
import "../../screens/Home/home.css";

const DESCRIPTION =
  "AiMantra is a software studio in Gurugram that designs and builds websites, web applications, mobile apps and custom software, including AyurMuni, Consult AI and enterprise HR, bid and reporting portals.";

/* Numbered blocks after the hero, in page order. Admin -> Content -> Homepage layout can hide any of them. */
const BLOCKS = [
  { flag: "showServices", C: ServicesOverview },
  { flag: "showIndustries", C: Industries },
  { flag: "showFounder", C: Leadership },
  { flag: "showDifference", C: Capabilities },
  { flag: "showFaq", C: Faq },
];

export default function Landing() {
  usePageMeta(null, DESCRIPTION, "home");
  const layout = useSection("homepage");
  const on = (flag) => layout[flag] !== false;
  // Statement and Our work carry their own fixed numbers (01, 02); the rest follow on from 03.
  let n = 2;
  return (
    <main id="main" className="home">
      <HomeHero />
<<<<<<< HEAD
      <Statement />
      <Work />
      <ServicesExplorer />
      <Industries />
      <Process />
      <Leadership />
      <Capabilities />
      <Faq />
=======
      {on("showStatement") && <Statement />}
      {on("showWork") && <Work />}
      {BLOCKS.filter((b) => on(b.flag)).map(({ flag, C }) => {
        n += 1;
        return <C key={flag} index={String(n).padStart(2, "0")} />;
      })}
>>>>>>> 8044a4bb3a564845f1b3cd59da8e218d206d1439
    </main>
  );
}
