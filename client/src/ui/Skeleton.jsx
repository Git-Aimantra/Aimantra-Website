import { useEffect, useState } from "react";

/** Base skeleton shimmer block. */
export function Skeleton({ w = "100%", h = 16, radius, className = "", style }) {
  return (
    <span
      className={`skel ${className}`.trim()}
      aria-hidden="true"
      style={{
        width: w,
        height: h,
        ...(radius !== undefined ? { borderRadius: radius } : null),
        ...style,
      }}
    />
  );
}

/** Tracks whether an <img> (or array of srcs) has finished loading, avoiding flicker for cached assets. */
export function useImageLoaded(ref, key) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [ref, key]);

  return [loaded, () => setLoaded(true)];
}

/** Full-page skeleton shown while lazy route bundles load. */
export function PageSkeleton() {
  return (
    <main id="main" className="page-skel page-top" aria-busy="true" aria-label="Loading page">
      <div className="wrap">
        <div className="page-skel__hero">
          <div className="page-skel__copy">
            <Skeleton w={140} h={14} radius={999} />
            <Skeleton w="88%" h={48} radius={10} />
            <Skeleton w="64%" h={48} radius={10} />
            <Skeleton w="92%" h={18} />
            <Skeleton w="76%" h={18} />
            <div className="page-skel__actions">
              <Skeleton w={156} h={46} radius={999} />
              <Skeleton w={132} h={46} radius={999} />
            </div>
          </div>
          <div className="page-skel__frame">
            <Skeleton w="100%" h="100%" radius={16} />
          </div>
        </div>

        <div className="page-skel__grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="page-skel__card">
              <Skeleton w="100%" h={180} radius={12} />
              <Skeleton w="40%" h={12} radius={999} />
              <Skeleton w="78%" h={24} />
              <Skeleton w="95%" h={14} />
              <Skeleton w="70%" h={14} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/** Skeleton for /projects/:id while waiting on CMS-added projects. */
export function ProjectDetailSkeleton() {
  return (
    <main id="main" className="pjd pjd-skel page-top" aria-busy="true" aria-label="Loading project">
      <div className="wrap">
        <div className="pjd-skel__crumb">
          <Skeleton w={110} h={16} />
          <Skeleton w={90} h={16} />
        </div>
        <div className="pjd-hero__grid">
          <div className="pjd-hero__copy">
            <Skeleton w={160} h={14} radius={999} />
            <Skeleton w="78%" h={52} radius={10} />
            <Skeleton w="90%" h={20} />
            <Skeleton w="68%" h={20} />
            <div className="page-skel__actions">
              <Skeleton w={156} h={46} radius={999} />
              <Skeleton w={164} h={46} radius={999} />
            </div>
          </div>
          <div className="pjd-card pjd-skel__card">
            <Skeleton w="55%" h={16} />
            <Skeleton w="100%" h={1} />
            <Skeleton w="80%" h={18} />
            <Skeleton w="65%" h={18} />
            <Skeleton w="72%" h={18} />
          </div>
        </div>
        <div className="pjd-skel__stage">
          <Skeleton w="100%" h={380} radius={16} />
        </div>
      </div>
    </main>
  );
}

/** Skeleton job rows for /career while GET /api/content resolves openings. */
export function OpeningsSkeleton({ count = 3 }) {
  return (
    <div className="crx-jobs" aria-busy="true" aria-label="Loading open positions">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="crx-job crx-job--skel" aria-hidden="true">
          <div className="crx-job__main">
            <Skeleton w={96} h={12} radius={999} />
            <Skeleton w="62%" h={24} style={{ marginTop: 10 }} />
            <Skeleton w="88%" h={14} style={{ marginTop: 12 }} />
          </div>
          <div className="crx-job__meta">
            <Skeleton w="78%" h={32} />
            <Skeleton w="72%" h={32} />
            <Skeleton w="66%" h={32} />
            <Skeleton w="74%" h={32} />
          </div>
          <div className="crx-job__cta">
            <Skeleton w={122} h={40} radius={999} />
          </div>
        </div>
      ))}
    </div>
  );
}
