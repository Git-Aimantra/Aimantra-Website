import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, errorMessage, formatDate } from "../adminApi";
import { ErrorNote, PageHead, Spinner } from "../ui";
import { GROUP_ORDER, sectionInfo } from "../editor/sectionMeta";

export default function ContentList() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .sections()
      .then(setRows)
      .catch((err) => setError(errorMessage(err, "Couldn't load the sections.")));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!rows) return <Spinner />;

  const groups = GROUP_ORDER.map((g) => ({ g, items: rows.filter((r) => sectionInfo(r.key).group === g) })).filter((x) => x.items.length);

  return (
    <>
      <PageHead title="Content" sub="Every section of the site. Changes go live within about a minute of saving." />
      {groups.map(({ g, items }) => (
        <section key={g} className="adm-section-group">
          <h2 className="adm-h2">{g}</h2>
          <ul className="adm-tiles">
            {items.map((r) => {
              const info = sectionInfo(r.key);
              return (
                <li key={r.key}>
                  <Link to={"/admin/content/" + r.key} className="adm-card adm-tile">
                    <span className="adm-tile__title">{info.label}</span>
                    <span className="adm-tile__text">{info.description}</span>
                    <span className="adm-tile__meta">{r.updatedAt ? "Updated " + formatDate(r.updatedAt) : "Not saved yet (showing the original content)"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
