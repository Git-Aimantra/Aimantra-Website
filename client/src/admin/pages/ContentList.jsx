import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, PencilLine } from "lucide-react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminContentListSkeleton, ErrorNote, PageHead } from "../ui";
import { GROUP_INFO, GROUP_ORDER, orderedKeys, sectionInfo } from "../editor/sectionMeta";
import { SectionIcon } from "../icons";

export default function ContentList() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    adminApi
      .sections()
      .then(setRows)
      .catch((err) => setError(errorMessage(err, "Couldn't load the sections.")));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!rows) return <AdminContentListSkeleton />;

  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
  const needle = q.trim().toLowerCase();
  const keys = orderedKeys(rows.map((r) => r.key)).filter((k) => {
    if (!needle) return true;
    const i = sectionInfo(k);
    return (i.label + " " + i.description + " " + i.group).toLowerCase().includes(needle);
  });
  const groups = GROUP_ORDER.map((g) => ({ g, items: keys.filter((k) => sectionInfo(k).group === g) })).filter((x) => x.items.length);

  return (
    <>
      <PageHead title="Website content" sub="Every word and picture on the site, grouped by page. Open a section, edit, press Save — the live site updates within about a minute.">
        <input className="adm-input adm-search-input" type="search" placeholder="Find a section, e.g. FAQ" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a section" />
      </PageHead>
      {groups.length === 0 && <p className="adm-muted">No section matches “{q}”.</p>}
      {groups.map(({ g, items }) => (
        <section key={g} className={"adm-section-group" + (g.startsWith("Not shown") ? " is-quiet" : "")}>
          <div className="adm-section-group__head">
            <h2 className="adm-h2">{g}</h2>
            {GROUP_INFO[g] && <p className="adm-hint">{GROUP_INFO[g]}</p>}
          </div>
          <ul className="adm-tiles">
            {items.map((k) => {
              const info = sectionInfo(k);
              const r = byKey[k];
              return (
                <li key={k} className="adm-card adm-tile">
                  <Link to={"/admin/content/" + k} className="adm-tile__main">
                    <span className="adm-tile__icon" aria-hidden="true">
                      <SectionIcon name={info.icon} />
                    </span>
                    <span className="adm-tile__title">{info.label}</span>
                    <span className="adm-tile__text">{info.description}</span>
                  </Link>
                  <span className="adm-tile__foot">
                    <span className="adm-tile__meta">{r && r.edited && r.updatedAt ? "Edited " + formatDate(r.updatedAt) : "Original content"}</span>
                    <span className="adm-row">
                      <a className="adm-icon-btn" href={(process.env.PUBLIC_URL || "") + info.viewPath} target="_blank" rel="noopener noreferrer" aria-label={"View " + info.label + " on the site"} title="View on site">
                        <ExternalLink size={14} />
                      </a>
                      <Link className="adm-btn adm-btn--soft adm-btn--sm" to={"/admin/content/" + k}>
                        <PencilLine size={14} aria-hidden="true" /> Edit
                      </Link>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
