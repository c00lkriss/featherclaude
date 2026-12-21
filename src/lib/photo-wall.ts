import { sizedImage } from "@/lib/image-url";

// Rows of photos that drift slowly in opposite directions, like a Mac
// screensaver. Only the photos on or near the screen exist at any time:
// one that drifts away is removed and a new one joins at the other end,
// so the whole collection passes by without slowing the phone down.

export type WallPhoto = { url: string; ar: number };

type Row = {
  track: HTMLDivElement;
  height: number;
  /** pixels per second; negative drifts left, positive drifts right */
  speed: number;
  x: number;
  tiles: { el: HTMLDivElement; w: number }[];
};

const GAP = 5;
// Share of the screen height for each row, and its speed.
const ROWS = [
  { share: 0.17, speed: -22 },
  { share: 0.25, speed: 28 },
  { share: 0.19, speed: -25 },
  { share: 0.22, speed: 21 },
  { share: 0.17, speed: -27 },
];

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function startPhotoWall(root: HTMLElement, photos: WallPhoto[]) {
  if (photos.length === 0) return { setPaused: () => {}, stop: () => {} };

  let deck: WallPhoto[] = [];
  let rows: Row[] = [];
  let width = 0;
  let paused = false;
  let frame = 0;
  let last = 0;

  // Every photo is shown once before any photo comes back.
  const deal = () => {
    if (deck.length === 0) deck = shuffle(photos);
    return deck.pop()!;
  };

  const makeTile = (row: Row) => {
    const photo = deal();
    const w = Math.round(row.height * photo.ar);
    const el = document.createElement("div");
    el.className = "wall-tile";
    el.style.width = `${w}px`;
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.onload = () => el.classList.add("is-loaded");
    const need = w * Math.min(window.devicePixelRatio || 1, 2);
    img.src = sizedImage(photo.url, {
      width: need <= 480 ? 480 : need <= 640 ? 640 : 900,
      quality: 68,
    });
    el.append(img);
    return { el, w };
  };

  // Keep each row filled a little beyond both edges, and drop what has left.
  const tend = (row: Row) => {
    const spare = Math.max(300, width * 0.8);
    let length = row.tiles.reduce((sum, t) => sum + t.w + GAP, 0);
    if (row.speed < 0) {
      while (row.x + length < width + spare) {
        const tile = makeTile(row);
        row.tiles.push(tile);
        row.track.append(tile.el);
        length += tile.w + GAP;
      }
      while (row.x + row.tiles[0].w + GAP < 0) {
        const gone = row.tiles.shift()!;
        gone.el.remove();
        row.x += gone.w + GAP;
      }
    } else {
      while (row.x > -spare) {
        const tile = makeTile(row);
        row.tiles.unshift(tile);
        row.track.prepend(tile.el);
        row.x -= tile.w + GAP;
        length += tile.w + GAP;
      }
      let end = row.tiles[row.tiles.length - 1];
      while (row.x + length - end.w - GAP > width) {
        end.el.remove();
        row.tiles.pop();
        length -= end.w + GAP;
        end = row.tiles[row.tiles.length - 1];
      }
    }
  };

  const place = (row: Row) => {
    row.track.style.transform = `translate3d(${row.x}px, 0, 0)`;
  };

  const build = () => {
    width = root.clientWidth;
    const space = root.clientHeight - GAP * (ROWS.length - 1);
    root.replaceChildren();
    rows = ROWS.map(({ share, speed }) => {
      const track = document.createElement("div");
      track.className = "wall-row";
      const height = Math.ceil(space * share);
      track.style.height = `${height}px`;
      root.append(track);
      // Start part-way through a photo so the rows never line up.
      const x = speed < 0 ? -Math.random() * height * 0.8 : width + Math.random() * height * 0.4;
      const row: Row = { track, height, speed, x, tiles: [] };
      tend(row);
      place(row);
      return row;
    });
  };

  const tick = (now: number) => {
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    for (const row of rows) {
      row.x += row.speed * dt;
      tend(row);
      place(row);
    }
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (paused) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // Rebuild when the phone is turned, not when the browser bar slides away.
  const onResize = () => {
    if (root.clientWidth !== width) build();
  };

  build();
  run();
  window.addEventListener("resize", onResize);

  return {
    setPaused(value: boolean) {
      paused = value;
      run();
    },
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      root.replaceChildren();
    },
  };
}
