import { Arrow } from "../../ui/kit";

/**
 * One opening from src/data/careers.js. `onApply` receives the job so the
 * general application can be pre-filled with its title.
 */
export default function JobCard({ job, onApply }) {
  const meta = [
    { label: "Department", value: job.department },
    { label: "Experience", value: job.experience },
    { label: "Type", value: job.type },
    { label: "Location", value: job.location },
  ].filter((m) => m.value);

  return (
    <article className="crx-job" aria-labelledby={`job-${job.id}`}>
      <div className="crx-job__main">
        {job.department && <p className="crx-job__dept">{job.department}</p>}
        <h3 id={`job-${job.id}`} className="crx-job__title">
          {job.title}
        </h3>
        {job.description && <p className="crx-job__desc">{job.description}</p>}
      </div>
      {meta.length > 0 && (
        <dl className="crx-job__meta">
          {meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="crx-job__cta">
        <a
          className="btn btn--brand btn--sm"
          href="#apply"
          onClick={(e) => {
            e.preventDefault();
            onApply(job);
          }}
          aria-label={`Apply now for ${job.title}`}
        >
          Apply Now <Arrow />
        </a>
      </div>
    </article>
  );
}
