import { useEffect, useState } from "react";
import "./newYearCountdown.css";

/**
 * Festive New Year 2027 countdown for the homepage hero.
 *
 *  - Before midnight on 1 Jan 2027 (visitor's local time): "Countdown to 2027" with D / H / M / S tiles.
 *  - From midnight until the end of 7 Jan 2027: "Happy New Year 2027" with a short sparkle burst.
 *  - After that (or when switched off in Admin -> Content -> Hero): renders nothing.
 *
 * One interval drives the ticking and is cleared on unmount (and once the banner has hidden itself).
 */
export const NEW_YEAR_AT = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
export const NEW_YEAR_HIDE_AT = new Date(2027, 0, 8, 0, 0, 0, 0).getTime();
export const DEFAULT_LABEL = "Countdown to 2027";

const pad = (n) => String(n).padStart(2, "0");

export function countdownParts(now) {
  const total = Math.max(0, Math.ceil((NEW_YEAR_AT - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function phaseAt(now) {
  if (now >= NEW_YEAR_HIDE_AT) return "hidden";
  if (now >= NEW_YEAR_AT) return "celebrate";
  return "countdown";
}

const COLORS = ["#f3cf8a", "#de7779", "#c53236", "#7db3ec", "#0c74d3", "#ffffff"];

// Deterministic decoration, so server and client renders match.
const WISH_WORDS = (() => {
  let index = 0;
  return ["Happy", "New", "Year"].map((word) =>
    Array.from(word).map((ch) => ({ ch, index: index++ }))
  );
})();
const WISH_LETTERS = 12;

const FIREWORKS = [
  { id: 1, delay: 250 },
  { id: 2, delay: 750 },
  { id: 3, delay: 1250 },
];
const FIREWORK_SPARKS = Array.from({ length: 12 }, (_, i) => i);
const CONFETTI = Array.from({ length: 20 }, (_, i) => ({
  x: 4 + ((i * 37) % 92),
  drift: ((i * 29) % 61) - 30,
  delay: 150 + ((i * 83) % 650),
  duration: 1900 + ((i * 137) % 800),
  rotate: (i % 2 ? -1 : 1) * (180 + ((i * 47) % 260)),
  color: COLORS[i % COLORS.length],
  round: i % 4 === 0,
}));

export default function NewYearCountdown({ enabled = true, label }) {
  const [now, setNow] = useState(() => Date.now());
  const phase = enabled === false ? "hidden" : phaseAt(now);
  const active = phase !== "hidden";

  useEffect(() => {
    if (!active) return undefined;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  if (!active) return null;

  const text = (typeof label === "string" && label.trim()) || DEFAULT_LABEL;
  const celebrate = phase === "celebrate";
  const t = countdownParts(now);
  const units = [
    ["Days", t.days],
    ["Hours", t.hours],
    ["Minutes", t.minutes],
    ["Seconds", t.seconds],
  ];

  return (
    <div className={`nyc${celebrate ? " nyc--celebrate" : ""}`} data-phase={phase}>
      {celebrate && (
        <div className="nyc__fx" aria-hidden="true">
          {FIREWORKS.map((fw) => (
            <span className={`nyc__firework nyc__firework--${fw.id}`} key={fw.id} style={{ "--d": `${fw.delay}ms` }}>
              <span className="nyc__firework-ring" />
              {FIREWORK_SPARKS.map((i) => (
                <i
                  key={i}
                  style={{
                    "--a": `${i * 30}deg`,
                    "--r": i % 2 ? 0.62 : 1,
                    background: COLORS[(i + fw.id) % COLORS.length === 4 ? 3 : (i + fw.id) % COLORS.length],
                  }}
                />
              ))}
            </span>
          ))}
          {CONFETTI.map((c, i) => (
            <i
              className={`nyc__confetti${c.round ? " nyc__confetti--round" : ""}`}
              key={i}
              style={{
                left: `${c.x}%`,
                background: c.color,
                "--drift": `${c.drift}px`,
                "--rot": `${c.rotate}deg`,
                animationDelay: `${c.delay}ms`,
                animationDuration: `${c.duration}ms`,
              }}
            />
          ))}
        </div>
      )}
      <div className="nyc__card">
        {celebrate && <span className="nyc__glow" aria-hidden="true" />}
        <span className="nyc__shine" aria-hidden="true" />
        {celebrate ? (
          <div className="nyc__wish">
            <span className="nyc__sr">Happy New Year 2027 🎉</span>
            <div className="nyc__wish-visual" aria-hidden="true">
              <span className="nyc__wish-text">
                {WISH_WORDS.map((word, w) => (
                  <span className="nyc__word" key={w}>
                    {word.map(({ ch, index }) => (
                      <span
                        className="nyc__ch"
                        data-ch={ch}
                        key={index}
                        style={{ "--i": index, backgroundPosition: `${(index / (WISH_LETTERS - 1)) * 100}% 0` }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
              <span className="nyc__year-group">
                <span className="nyc__year">2027</span>
                <span className="nyc__party">🎉</span>
              </span>
            </div>
          </div>
        ) : (
          <>
            <p className="nyc__label">
              <span className="nyc__spark" aria-hidden="true" />
              <span>{text}</span>
            </p>
            <div
              className="nyc__tiles"
              role="timer"
              aria-live="off"
              aria-label={`${text}: ${t.days} days, ${t.hours} hours, ${t.minutes} minutes remaining`}
            >
              {units.map(([name, value], i) => (
                <div className="nyc__unit" key={name}>
                  {i > 0 && <span className="nyc__sep" aria-hidden="true">:</span>}
                  <span className="nyc__tile">
                    <span className="nyc__num">{pad(value)}</span>
                    <span className="nyc__name">{name}</span>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {/* Announced once per phase change, never every second. */}
      <span className="nyc__sr" aria-live="polite">
        {celebrate ? "Happy New Year 2027" : ""}
      </span>
    </div>
  );
}
