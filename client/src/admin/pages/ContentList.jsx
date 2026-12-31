import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, PencilLine, X } from "lucide-react";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { AdminContentListSkeleton, Badge, ErrorNote, PageHead } from "../ui";
import { GROUP_INFO, GROUP_ORDER, orderedKeys, sectionInfo } from "../editor/sectionMeta";
import { SectionIcon } from "../icons";
import { isShown } from "../../data/visibility";

export default function ContentList() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError("");
    adminApi
      .sections()
      .then((d) => !cancelled && setRows(d))
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load the sections.")));
    return () => {
      cancelled = true;
    };
  }, [reload]);

  if (error) return <ErrorNote onRetry={() => setReload((n) => n + 1)}>{error}</ErrorNote>;
  if (!rows) return <AdminContentListSkeleton />;

  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
  const editedCount = rows.filter((r) => r.edited).length;
  const needle = q.trim().toLowerCase();
  const keys = orderedKeys(rows.map((r) => r.key)).filter((k) => {
    if (filter === "edited" && !(byKey[k] && byKey[k].edited)) return false;
    if (!needle) return true;
    const i = sectionInfo(k);
    return (i.label + " " + i.description + " " + i.group + " " + k).toLowerCase().includes(needle);
  });
  const groups = GROUP_ORDER.map((g) => ({ g, items: keys.filter((k) => sectionInfo(k).group === g) })).filter((x) => x.items.length);

  return (
    <>
      <PageHead
        title="Website content"
        sub="Every word, image, and video on the site, organized by page. Click Edit on any card to update it — every save keeps a backup version."
      >
        <div className="adm-search-wrap">
          <input
            className="adm-input adm-search-input"
            type="search"
            placeholder="Search sections (e.g. Hero, FAQ, Projects)…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Find a section"
          />
          {q && (
            <button type="button" className="adm-search-clear" onClick={() => setQ("")} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>
      </PageHead>

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter sections">
          <button type="button" role="tab" aria-selected={filter === "all"} className={"adm-tab" + (filter === "all" ? " is-active" : "")} onClick={() => setFilter("all")}>
            All sections ({rows.length})
          </button>
          <button type="button" role="tab" aria-selected={filter === "edited"} className={"adm-tab" + (filter === "edited" ? " is-active" : "")} onClick={() => setFilter("edited")}>
            Customized ({editedCount})
          </button>
        </div>
        <span className="adm-hint">Tip: Use “View on site” on any card to check where it appears.</span>
      </div>

      {groups.length === 0 && (
        <div className="adm-card">
          <p className="adm-muted">
            {filter === "edited" && !q ? "No sections have been customized yet — all sections currently use the original site content." : "No section matches “" + q + "”."}
          </p>
        </div>
      )}

      {groups.map(({ g, items }) => (
        <section key={g} className={"adm-section-group" + (g.startsWith("Not shown") ? " is-quiet" : "")}>
          <div className="adm-section-group__head">
            <h2 className="adm-h2">
              {g} <span className="adm-pill">{items.length}</span>
            </h2>
            {GROUP_INFO[g] && <p className="adm-hint">{GROUP_INFO[g]}</p>}
          </div>
          <ul className="adm-tiles">
            {items.map((k) => {
              const info = sectionInfo(k);
              const r = byKey[k];
              const edited = Boolean(r && r.edited);
              const hidden = Boolean(r && r.data && !isShown(r.data.visible));
              return (
                <li key={k} className={"adm-card adm-tile" + (hidden ? " is-hidden" : "")}>
                  <Link to={"/admin/content/" + k} className="adm-tile__main">
                    <span className="adm-tile__top">
                      <span className="adm-tile__icon" aria-hidden="true">
                        <SectionIcon name={info.icon} />
                      </span>
                      <span className="adm-row">
                        {hidden && <Badge kind="warn">Hidden</Badge>}
                        <Badge kind={edited ? "ok" : "muted"}>{edited ? "Customized" : "Default"}</Badge>
                      </span>
                    </span>
                    <span className="adm-tile__title">{info.label}</span>
                    <span className="adm-tile__text">{info.description}</span>
                  </Link>
                  <span className="adm-tile__foot">
                    <span className="adm-tile__meta">{edited && r.updatedAt ? "Saved " + formatDate(r.updatedAt) : "Original website content"}</span>
                    <span className="adm-row">
                      <a
                        className="adm-icon-btn"
                        href={(process.env.PUBLIC_URL || "") + info.viewPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={"View " + info.label + " on the site"}
                        title="View on live site"
                      >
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
