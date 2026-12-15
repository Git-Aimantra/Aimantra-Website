import HomeHero from "../../screens/Home/HomeHero";
import Statement from "../../screens/Home/Statement";
import Work from "../../screens/Home/Work";
import ServicesExplorer from "../../screens/Home/ServicesExplorer";
import Industries from "../../screens/Home/Industries";
import Process from "../../screens/Home/Process";
import Leadership from "../../screens/Home/Leadership";
import Capabilities from "../../screens/Home/Capabilities";
import Faq from "../../screens/Home/Faq";
import { usePageMeta } from "../../ui/kit";
import "../../screens/Home/home.css";

const DESCRIPTION =
  "AiMantra is a software studio in Gurugram that designs and builds websites, web applications, mobile apps and custom software, including AyurMuni, Consult AI and enterprise HR, bid and reporting portals.";

export default function Landing() {
  usePageMeta(null, DESCRIPTION);
  return (
    <main id="main" className="home">
      <HomeHero />
      <Statement />
      <Work />
      <ServicesExplorer />
      <Industries />
      <Process />
      <Leadership />
      <Capabilities />
      <Faq />
    </main>
  );
}
