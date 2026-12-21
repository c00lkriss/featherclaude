import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { LINKS_SLIDES, slideUrl } from "@/lib/links-slides";
import { useSiteSettings } from "@/lib/site-settings";
import linksCss from "../styles/links.css?url";

// Landing page for the QR code printed on the Coolkriss 2027 desk calendar.
// The printed code points to https://coolkriss.in/links, so keep this path.
// The destinations below can be changed at any time.

const TITLE = "Coolkriss: website, Instagram and YouTube";
const DESCRIPTION = "Choose where to see more of Gokul Krishna Addanki's bird photography.";
const HOLD_MS = 8500;

export const Route = createFileRoute("/links")({
  // Open on the bird of the current month in India.
  loader: () => ({
    start: new Date(Date.now() + 5.5 * 3600 * 1000).getUTCMonth() % LINKS_SLIDES.length,
  }),
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://coolkriss.in/links" },
    ],
    links: [
      { rel: "canonical", href: "https://coolkriss.in/links" },
      { rel: "stylesheet", href: linksCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Sans:ital,wght@0,400;0,600;1,400&display=swap",
      },
      ...(loaderData
        ? [
            {
              rel: "preload",
              as: "image",
              href: slideUrl(LINKS_SLIDES[loaderData.start]),
              fetchPriority: "high" as const,
            },
          ]
        : []),
    ],
  }),
  component: LinksPage,
});

const icon = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const DESTINATIONS: { href: string; title: string; detail: string; icon: ReactNode }[] = [
  {
    href: "/",
    title: "Website",
    detail: "coolkriss.in",
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.5 12h19M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5s-1.3 6.8-3.9 9.5c-2.6-2.7-3.9-5.9-3.9-9.5s1.3-6.8 3.9-9.5z" />
      </svg>
    ),
  },
  {
    href: "https://www.instagram.com/coolkriss/",
    title: "Instagram",
    detail: "@coolkriss",
    icon: (
      <svg {...icon}>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "https://www.youtube.com/@CoolKrissGokul",
    title: "YouTube",
    detail: "@CoolKrissGokul",
    icon: (
      <svg {...icon}>
        <rect x="1.8" y="4.8" width="20.4" height="14.4" rx="4.2" />
        <path d="M10 9v6l5.2-3z" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

type Shown = { i: number; k: number };

function LinksPage() {
  const { start } = Route.useLoaderData();
  const { data: settings } = useSiteSettings();
  // The photo on show is last; the one fading out stays underneath it.
  const [shown, setShown] = useState<Shown[]>([{ i: start, k: 0 }]);
  const [paused, setPaused] = useState(false);
  const busy = useRef(false);
  const top = shown[shown.length - 1];
  const bird = LINKS_SLIDES[top.i];

  // Move on only once the next photo has loaded. Skip any that fail.
  const next = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    for (let step = 1; step < LINKS_SLIDES.length; step++) {
      const i = (top.i + step) % LINKS_SLIDES.length;
      const img = new Image();
      img.src = slideUrl(LINKS_SLIDES[i]);
      try {
        await img.decode();
        setShown((s) => [s[s.length - 1], { i, k: top.k + 1 }]);
        break;
      } catch {
        // try the following bird
      }
    }
    busy.current = false;
  }, [top.i, top.k]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused) return;
    // Fetch the next photo early so the change is smooth on mobile data.
    const warm = setTimeout(() => {
      new Image().src = slideUrl(LINKS_SLIDES[(top.i + 1) % LINKS_SLIDES.length]);
    }, 1500);
    const timer = setInterval(() => {
      if (!document.hidden) void next();
    }, HOLD_MS);
    return () => {
      clearTimeout(warm);
      clearInterval(timer);
    };
  }, [paused, next, top.i]);

  return (
    <div className={paused ? "ck is-paused" : "ck"} style={{ "--c": bird.color } as CSSProperties}>
      <div className="ck-photos">
        {shown.map(({ i, k }) => {
          const s = LINKS_SLIDES[i];
          return (
            <div key={k} className={k ? "ck-slide is-new" : "ck-slide"}>
              <div
                className="ck-zoom"
                data-from={s.from}
                style={
                  {
                    "--ar": s.ar,
                    "--fx": s.fx,
                    "--fy": s.fy,
                    "--z": s.z,
                    "--reach": k ? "42cqw" : "18cqw",
                  } as CSSProperties
                }
              >
                <img src={slideUrl(s)} alt={s.name} draggable={false} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="ck-scrim" />

      <button type="button" className="ck-next" aria-label="Show the next bird" onClick={next} />

      <div className="ck-top">
        {settings?.logo_url ? (
          <img className="ck-logo" src={settings.logo_url} alt="Coolkriss" />
        ) : (
          <span />
        )}
        <button
          type="button"
          className="ck-pause"
          aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}
          onClick={() => setPaused((p) => !p)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
            {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.4v12H3zM9.6 2H13v12H9.6z" />}
          </svg>
        </button>
      </div>

      <div className="ck-panel">
        <p key={top.k} className="ck-bird">
          <b>{bird.name}</b>
          <i>{bird.latin}</i>
        </p>
        <h1>Where would you like to go?</h1>
        <ul>
          {DESTINATIONS.map((d) => (
            <li key={d.title}>
              <a href={d.href}>
                {d.icon}
                <strong>{d.title}</strong>
                <small>{d.detail}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
