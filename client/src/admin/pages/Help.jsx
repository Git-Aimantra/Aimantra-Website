import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { PageHead } from "../ui";
import { HELP_EXAMPLES, searchHelp, shouldOpenTopMatch } from "../helpCatalog";

export default function Help() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const results = useMemo(() => searchHelp(asked), [asked]);

  function ask(text) {
    const next = String(text || "").trim();
    setQuestion(next);
    setAsked(next);
    const matches = searchHelp(next);
    if (shouldOpenTopMatch(matches, next)) navigate(matches[0].to);
  }

  return (
    <>
      <PageHead
        title="Help"
        sub="Ask where to edit something. If the match is clear, Help opens that screen. Otherwise pick the right result."
      />

      <form
        className="adm-card adm-help-ask"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <label className="adm-label" htmlFor="adm-help-q">
          What do you want to change?
        </label>
        <div className="adm-help-ask__row">
          <input
            id="adm-help-q"
            className="adm-input"
            type="search"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Where do I hide the founder section?"
            autoComplete="off"
          />
          <button type="submit" className="adm-btn adm-btn--primary" disabled={!question.trim()}>
            <Search size={15} aria-hidden="true" /> Find it
          </button>
        </div>
        <div className="adm-help-examples">
          {HELP_EXAMPLES.map((example) => (
            <button key={example} type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => ask(example)}>
              {example}
            </button>
          ))}
        </div>
      </form>

      {asked && !results.length && (
        <div className="adm-card">
          <p className="adm-muted">No match for “{asked}”. Try a section name such as Founder, Projects, FAQ or Contact.</p>
        </div>
      )}

      {results.length > 0 && (
        <section className="adm-section-group">
          <div className="adm-section-group__head">
            <h2 className="adm-h2">
              Best matches <span className="adm-pill">{results.length}</span>
            </h2>
            <p className="adm-hint">Open a result to edit that part of the website.</p>
          </div>
          <ul className="adm-help-results">
            {results.map((item) => (
              <li key={item.id} className="adm-card adm-help-result">
                <div>
                  <p className="adm-help-result__group">{item.group}</p>
                  <h3 className="adm-h2">{item.title}</h3>
                  <p className="adm-muted">{item.answer}</p>
                </div>
                <Link className="adm-btn adm-btn--primary adm-btn--sm" to={item.to}>
                  Open this <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
