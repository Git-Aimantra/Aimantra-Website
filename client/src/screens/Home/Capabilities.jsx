import { Eyebrow } from "../../ui/kit";
import Reveal from "../../ui/Reveal";
import { useCmsBlock, useSection } from "../../data/cms";

export default function Capabilities({ index = "07", tone = "" }) {
  const { data: DIFFERENCE } = useCmsBlock("difference");
  const head = useSection("difference");
  return (
    <section id="difference" className={`section caps ${tone}`.trim()} aria-labelledby="caps-title">
      <div className="wrap">
        <header className="shead">
          <Reveal className="shead__label">
            <Eyebrow index={index}>{head.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={1} className="shead__title">
            <h2 id="caps-title" className="t-h2">
              {head.title}
            </h2>
          </Reveal>
          {/* <Reveal delay={2} className="shead__aside">
            <p>
              Most vendors sell familiarity. We sell software that earns its place — measured in
              decisions sped up, hours returned, and work that holds under real use.
            </p>
          </Reveal> */}
        </header>

        <div className="caps__compare" role="table" aria-label="Industry default versus AiMantra standard">
          <div className="caps__cols" role="row" aria-hidden="true">
            <span className="caps__col-label caps__col-label--topic" />
            <span className="caps__col-label">{head.marketLabel || "Industry default"}</span>
            <span className="caps__col-label caps__col-label--ours">{head.oursLabel || "AiMantra standard"}</span>
          </div>
          <ul className="caps__list">
            {DIFFERENCE.map((row, i) => (
              <Reveal as="li" key={row.id} delay={i % 3} className="caps__row row-fx" role="row">
                <p className="caps__topic" role="rowheader">
                  {row.topic}
                </p>
                <p className="caps__market" role="cell">
                  {row.market}
                </p>
                <p className="caps__ours" role="cell">
                  {row.ours}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
