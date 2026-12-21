// Photos behind the /links page. They are the birds of the Coolkriss 2027
// calendar, and the page opens on the bird for the current month.
//
// To swap a photo: change `src` to its path in the "photos" storage bucket,
// then set `fx` and `fy` to where the bird is (0 to 1, from the left and top).

export type LinksSlide = {
  name: string;
  latin: string;
  src: string;
  /** width divided by height */
  ar: number;
  fx: number;
  fy: number;
  /** extra zoom for birds that are small in the frame */
  z: number;
  /** side the view glides in from */
  from: "left" | "right";
  /** panel colour, taken from the calendar month */
  color: string;
};

export const LINKS_SLIDES: LinksSlide[] = [
  {
    name: "Red-billed Leiothrix",
    latin: "Leiothrix lutea",
    src: "Passeriformes/red-billed-leiothrix-q51m.jpg",
    ar: 1.777,
    fx: 0.39,
    fy: 0.57,
    z: 1,
    from: "right",
    color: "#8a0e18",
  },
  {
    name: "Pallid Harrier",
    latin: "Circus macrourus",
    src: "Accipitriformes/pallid-harrier-1780643212494.jpg",
    ar: 1.779,
    fx: 0.42,
    fy: 0.4,
    z: 1,
    from: "right",
    color: "#55300c",
  },
  {
    name: "Kalij Pheasant",
    latin: "Lophura leucomelanos",
    src: "Galliformes/kalij-pheasant-5rrt.jpg",
    ar: 1.779,
    fx: 0.48,
    fy: 0.6,
    z: 1,
    from: "right",
    color: "#23324f",
  },
  {
    name: "Common Kingfisher",
    latin: "Alcedo atthis",
    src: "Coraciiformes/common-kingfisher-oo35.jpg",
    ar: 0.8,
    fx: 0.42,
    fy: 0.54,
    z: 1.3,
    from: "right",
    color: "#0f4f5c",
  },
  {
    name: "Barred Buttonquail",
    latin: "Turnix suscitator",
    src: "Charadriiformes/barred-button-quail-l2oh.jpg",
    ar: 1.779,
    fx: 0.55,
    fy: 0.52,
    z: 1,
    from: "right",
    color: "#5c3620",
  },
  {
    name: "Oriental Dwarf Kingfisher",
    latin: "Ceyx erithaca",
    src: "Coraciiformes/oriental-dwarf-kingfisher-1780642329733.jpg",
    ar: 1.779,
    fx: 0.51,
    fy: 0.56,
    z: 1.12,
    from: "left",
    color: "#7f174b",
  },
  {
    name: "Lesser Kestrel",
    latin: "Falco naumanni",
    src: "Falconiformes/lesser-kestrel-sn2j.jpg",
    ar: 1.779,
    fx: 0.53,
    fy: 0.4,
    z: 1,
    from: "right",
    color: "#78443a",
  },
  {
    name: "Amur Falcon",
    latin: "Falco amurensis",
    src: "Falconiformes/amur-falcon-ytm3.jpg",
    ar: 1.777,
    fx: 0.52,
    fy: 0.5,
    z: 1,
    from: "left",
    color: "#673354",
  },
  {
    name: "Eurasian Hoopoe",
    latin: "Upupa epops",
    src: "Bucerotiformes/eurasian-hoopoe-sex3.jpg",
    ar: 1.777,
    fx: 0.52,
    fy: 0.6,
    z: 1,
    from: "left",
    color: "#743d17",
  },
  {
    name: "Red Avadavat",
    latin: "Amandava amandava",
    src: "Passeriformes/red-avadavat-exuh.jpg",
    ar: 1.777,
    fx: 0.46,
    fy: 0.52,
    z: 1.35,
    from: "right",
    color: "#87392b",
  },
  {
    name: "Shikra",
    latin: "Tachyspiza badia",
    src: "Accipitriformes/shikra-phjg.jpg",
    ar: 1.777,
    fx: 0.72,
    fy: 0.46,
    z: 1.05,
    from: "left",
    color: "#1f4d2e",
  },
  {
    name: "Rusty-cheeked Scimitar-Babbler",
    latin: "Erythrogenys erythrogenys",
    src: "Passeriformes/rusty-cheeked-scimitar-babbler-e5as.jpg",
    ar: 1.779,
    fx: 0.45,
    fy: 0.58,
    z: 1,
    from: "right",
    color: "#8f4613",
  },
];

const BUCKET = "https://vdqspyufborvsgcmnzmo.supabase.co/storage/v1/render/image/public/photos/";

export function slideUrl(s: LinksSlide): string {
  const width = s.ar < 1 ? 1000 : s.z > 1.1 ? 1800 : 1400;
  return `${BUCKET}${s.src}?width=${width}&quality=70&resize=contain`;
}
