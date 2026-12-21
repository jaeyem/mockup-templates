/**
 * The three preview devices, measured in CSS px at the device's own scale (the iframe is exactly
 * the width a visitor's browser would have on that device). The viewer scales the whole device down
 * to fit the screen with transform: scale(); nothing in here is scaled.
 *
 * Proportions come from the real hardware:
 * - iPhone 18 Pro Max: 440 × 956 pt screen, same footprint as the 17 Pro Max (78.0 × 163.4 mm, about
 *   6 px per mm), a Dynamic Island about a quarter smaller than the 17 Pro's.
 * - iPad Air 11-inch: 820 × 1180 pt screen in a 178.5 × 247.6 mm body (about 5.2 px per mm), so a
 *   ~10 mm even bezel. Front camera on the long edge.
 * - ASUS ProArt 27-inch (16:9): 1440 × 810 px screen, hairline bezels, a thicker chin, angular stand.
 *
 * Landscape is the portrait device turned a quarter clockwise: the left edge becomes the top.
 */

export type DeviceId = "mobile" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";
type Edge = "top" | "right" | "bottom" | "left";

export type Rect = { x: number; y: number; w: number; h: number };
export type Finish = { id: string; label: string; color: string };

export type DeviceSpec = {
  id: DeviceId;
  /** The toggle label. The only place the device's name appears. */
  label: string;
  rotates: boolean;
  finishes: Finish[];
  defaultFinish: string;
  /** Frame color when the device has no finishes. */
  color: string;
};

export const DEVICES: DeviceSpec[] = [
  {
    id: "mobile",
    label: "iPhone 18 Pro Max",
    rotates: true,
    finishes: [
      { id: "black", label: "Black", color: "#3b3c3f" },
      { id: "silver", label: "Silver", color: "#d5d7da" },
      { id: "glacier", label: "Glacier", color: "#c2d3df" },
      { id: "burgundy", label: "Burgundy", color: "#5f1f2c" },
    ],
    defaultFinish: "silver",
    color: "#d5d7da",
  },
  {
    id: "tablet",
    label: "iPad Air",
    rotates: true,
    finishes: [
      { id: "space-gray", label: "Space Gray", color: "#76777b" },
      { id: "blue", label: "Blue", color: "#a6bcd0" },
      { id: "purple", label: "Purple", color: "#b4aacb" },
      { id: "starlight", label: "Starlight", color: "#e1d9c9" },
    ],
    defaultFinish: "space-gray",
    color: "#76777b",
  },
  {
    id: "desktop",
    label: "ASUS Monitor",
    rotates: false,
    finishes: [],
    defaultFinish: "",
    color: "#18181a",
  },
];

export const deviceSpec = (id: DeviceId) => DEVICES.find((d) => d.id === id)!;

export type Button = Rect & { kind: "button" | "control"; edge: Edge };

export type Geometry = {
  /** The body, inside the box at (margin, margin). `rim` is the colored metal edge. */
  body: { w: number; h: number; radius: number; rim: number };
  /** The display, relative to the body. */
  screen: Rect & { radius: number };
  /** The iframe, relative to the screen. Bars sit around it and never on it. */
  view: Rect;
  /** Interface bars drawn by the frame, relative to the screen. */
  bars: { status?: Rect; address?: Rect; home?: Rect; browser?: Rect };
  /** Dynamic Island, relative to the screen. */
  island?: Rect;
  /** Front camera, relative to the body. */
  camera?: { x: number; y: number; r: number };
  /** Buttons, relative to the body (they stick out past its edges). */
  buttons: Button[];
  stand: boolean;
  /** Where the body sits in the box, and the box's full size (buttons and stand included). */
  margin: number;
  box: { w: number; h: number };
};

const MARGIN = 6;
/** How far the monitor's stand reaches below its body. */
export const STAND_DROP = 240;

type ButtonDef = { edge: Edge; at: number; len: number; kind?: "button" | "control" };

/** A button defined along a portrait edge, turned to the given orientation (clockwise). */
function placeButtons(defs: ButtonDef[], portrait: { w: number; h: number }, o: Orientation): Button[] {
  return defs.map(({ edge, at, len, kind = "button" }) => {
    let e = edge;
    let pos = at;
    if (o === "landscape") {
      // (x, y) in portrait -> (H - y, x) in landscape.
      if (edge === "left") [e, pos] = ["top", portrait.h - at - len];
      else if (edge === "right") [e, pos] = ["bottom", portrait.h - at - len];
      else if (edge === "top") [e, pos] = ["right", at];
      else [e, pos] = ["left", at];
    }
    const bodyW = o === "landscape" ? portrait.h : portrait.w;
    const bodyH = o === "landscape" ? portrait.w : portrait.h;
    const t = kind === "control" ? 2 : 3.5; // how far it sticks out
    const overlap = 2; // tucked under the body's edge
    switch (e) {
      case "left":
        return { kind, edge: e, x: -t, y: pos, w: t + overlap, h: len };
      case "right":
        return { kind, edge: e, x: bodyW - overlap, y: pos, w: t + overlap, h: len };
      case "top":
        return { kind, edge: e, x: pos, y: -t, w: len, h: t + overlap };
      default:
        return { kind, edge: e, x: pos, y: bodyH - overlap, w: len, h: t + overlap };
    }
  });
}

function boxFor(body: { w: number; h: number }, stand = false) {
  return { w: body.w + MARGIN * 2, h: body.h + MARGIN * 2 + (stand ? STAND_DROP : 0) };
}

function phone(o: Orientation): Geometry {
  const rim = 8;
  const bezel = 7;
  const portrait = { w: 440 + 2 * (rim + bezel), h: 956 + 2 * (rim + bezel) }; // 470 × 986
  const buttons = placeButtons(
    [
      { edge: "left", at: 186, len: 44 }, // Action button
      { edge: "left", at: 262, len: 78 }, // volume up
      { edge: "left", at: 356, len: 78 }, // volume down
      { edge: "right", at: 300, len: 128 }, // side button
      { edge: "right", at: 628, len: 96, kind: "control" }, // Camera Control
    ],
    portrait,
    o,
  );
  const island = { w: 95, h: 34 };
  if (o === "portrait") {
    const body = { ...portrait, radius: 77, rim };
    return {
      body,
      screen: { x: rim + bezel, y: rim + bezel, w: 440, h: 956, radius: 62 },
      // Status bar 62, then the page, then Safari's compact address bar (56) and the home indicator (28).
      view: { x: 0, y: 62, w: 440, h: 810 },
      bars: {
        status: { x: 0, y: 0, w: 440, h: 62 },
        address: { x: 0, y: 872, w: 440, h: 56 },
        home: { x: 0, y: 928, w: 440, h: 28 },
      },
      island: { x: (440 - island.w) / 2, y: 11, ...island },
      buttons,
      stand: false,
      margin: MARGIN,
      box: boxFor(body),
    };
  }
  // Landscape: no status bar (as on a real iPhone), Safari keeps the page clear of the Dynamic Island
  // and the corners with a 62 px inset on both sides, and the address bar and home indicator sit below.
  const body = { w: portrait.h, h: portrait.w, radius: 77, rim };
  return {
    body,
    screen: { x: rim + bezel, y: rim + bezel, w: 956, h: 440, radius: 62 },
    view: { x: 62, y: 0, w: 832, h: 388 },
    bars: {
      address: { x: 0, y: 388, w: 956, h: 34 },
      home: { x: 0, y: 422, w: 956, h: 18 },
    },
    island: { x: 956 - 11 - island.h, y: (440 - island.w) / 2, w: island.h, h: island.w },
    buttons,
    stand: false,
    margin: MARGIN,
    box: boxFor(body),
  };
}

function tablet(o: Orientation): Geometry {
  const rim = 5;
  const bezel = 49;
  const edge = rim + bezel; // 54
  const portrait = { w: 820 + 2 * edge, h: 1180 + 2 * edge }; // 928 × 1288
  const buttons = placeButtons(
    [
      { edge: "top", at: 692, len: 112 }, // top button
      { edge: "right", at: 150, len: 82 }, // volume up
      { edge: "right", at: 244, len: 82 }, // volume down
    ],
    portrait,
    o,
  );
  const land = o === "landscape";
  const screen = land ? { w: 1180, h: 820 } : { w: 820, h: 1180 };
  const body = { w: land ? portrait.h : portrait.w, h: land ? portrait.w : portrait.h, radius: 72, rim };
  return {
    body,
    screen: { x: edge, y: edge, ...screen, radius: 18 },
    // iPadOS status bar (24), Safari's toolbar with the address field (50), then the page.
    view: { x: 0, y: 74, w: screen.w, h: screen.h - 74 },
    bars: {
      status: { x: 0, y: 0, w: screen.w, h: 24 },
      address: { x: 0, y: 24, w: screen.w, h: 50 },
    },
    // On the long edge: the left in portrait, the top in landscape.
    camera: land ? { x: body.w / 2, y: rim + bezel / 2, r: 4 } : { x: rim + bezel / 2, y: body.h / 2, r: 4 },
    buttons,
    stand: false,
    margin: MARGIN,
    box: boxFor(body),
  };
}

function monitor(): Geometry {
  const rim = 2;
  const side = 10;
  const chin = 32;
  const body = { w: 1440 + 2 * (rim + side), h: 810 + 2 * rim + side + chin, radius: 8, rim };
  return {
    body,
    screen: { x: rim + side, y: rim + side, w: 1440, h: 810, radius: 2 },
    view: { x: 0, y: 40, w: 1440, h: 770 },
    bars: { browser: { x: 0, y: 0, w: 1440, h: 40 } },
    buttons: [],
    stand: true,
    margin: MARGIN,
    box: boxFor(body, true),
  };
}

export function geometry(device: DeviceId, o: Orientation): Geometry {
  if (device === "mobile") return phone(o);
  if (device === "tablet") return tablet(o);
  return monitor();
}

/** No frame: the page alone at the device's width (or the room there is), full height, unscaled. */
export function bareGeometry(device: DeviceId, o: Orientation, room: { w: number; h: number }): Geometry {
  const w = Math.max(200, Math.min(geometry(device, o).view.w, Math.floor(room.w)));
  const h = Math.max(200, Math.floor(room.h));
  return {
    body: { w, h, radius: 0, rim: 0 },
    screen: { x: 0, y: 0, w, h, radius: 0 },
    view: { x: 0, y: 0, w, h },
    bars: {},
    buttons: [],
    stand: false,
    margin: 0,
    box: { w, h },
  };
}

/** The largest scale, never above 1, at which a box fits the room. */
export function fitScale(box: { w: number; h: number }, room: { w: number; h: number }) {
  return Math.max(0.05, Math.min(1, room.w / box.w, room.h / box.h));
}

/** "Tidewell Plumbing & Drain" -> "tidewellplumbingdrain.com". */
export function fictionalDomain(business: string) {
  const name = business
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `${name || "example"}.com`;
}
