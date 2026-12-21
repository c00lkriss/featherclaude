import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { startPhotoWall, type WallPhoto } from "@/lib/photo-wall";
import linksCss from "../styles/links.css?url";

// Landing page for the QR code printed on the Coolkriss 2027 desk calendar.
// The printed code points to https://coolkriss.in/links, so keep this path.
// The destinations below can be changed at any time. The background shows
// every photo in the gallery, so new uploads appear here by themselves.

const TITLE = "Coolkriss: website, Instagram and YouTube";
const DESCRIPTION = "Bird photography by Gokul Krishna Addanki. Website, Instagram and YouTube.";

type LinksData = { photos: WallPhoto[]; logo: string };

async function loadLinksData(): Promise<LinksData> {
  try {
    const [photos, settings] = await Promise.all([
      supabase.from("photos").select("image_url, image_width, image_height").limit(1000),
      supabase.from("site_settings").select("value").eq("key", "logo_url").maybeSingle(),
    ]);
    return {
      photos: (photos.data ?? [])
        .filter((p) => p.image_url)
        .map((p) => ({
          url: p.image_url,
          ar: p.image_width && p.image_height ? p.image_width / p.image_height : 16 / 9,
        })),
      logo: settings.data?.value ?? "",
    };
  } catch (error) {
    // The buttons must work even if the photos cannot be fetched.
    console.error(error);
    return { photos: [], logo: "" };
  }
}

export const Route = createFileRoute("/links")({
  // Send the page after 3 seconds at most; the phone then asks for the photos itself.
  loader: () =>
    Promise.race([
      loadLinksData(),
      new Promise<LinksData>((resolve) =>
        setTimeout(() => resolve({ photos: [], logo: "" }), 3000),
      ),
    ]),
  staleTime: Infinity,
  head: () => ({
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
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600&family=DM+Sans:wght@400&display=swap",
      },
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

function LinksPage() {
  const loaded = Route.useLoaderData();
  const [{ photos, logo }, setData] = useState<LinksData>(loaded);
  const wall = useRef<HTMLDivElement>(null);
  const control = useRef<ReturnType<typeof startPhotoWall> | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (loaded.photos.length === 0) void loadLinksData().then(setData);
  }, [loaded]);

  useEffect(() => {
    if (!wall.current) return;
    control.current = startPhotoWall(wall.current, photos);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    return () => control.current?.stop();
  }, [photos]);

  useEffect(() => {
    control.current?.setPaused(paused);
  }, [paused, photos]);

  return (
    <div className="ck">
      <div ref={wall} className="ck-wall" aria-hidden="true" />

      <div className="ck-panel">
        <h1 className="sr-only">Coolkriss bird photography</h1>
        {logo && <img className="ck-logo" src={logo} alt="" />}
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

      <button
        type="button"
        className="ck-pause"
        aria-label={paused ? "Play the moving photos" : "Pause the moving photos"}
        onClick={() => setPaused((p) => !p)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.4v12H3zM9.6 2H13v12H9.6z" />}
        </svg>
      </button>
    </div>
  );
}
