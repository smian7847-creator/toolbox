import { DEFAULT_LOGO_SIZE_RATIO } from "./logo-safety";

export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

/** Shape of each data module (the small squares that make up the code body). */
export type BodyShape =
  | "square"
  | "small-squares"
  | "rounded"
  | "fluid"
  | "dots"
  | "small-dots"
  | "classy"
  | "classy-rounded"
  | "diamond"
  | "vertical"
  | "horizontal"
  | "mosaic";

/** Shape of the outer 7x7 ring of each of the three corner "eyes". */
export type EyeFrameShape =
  | "square"
  | "rounded"
  | "extra-rounded"
  | "circle"
  | "leaf"
  | "leaf-reverse"
  | "pointed"
  | "octagon"
  | "dotted";

/** Shape of the 3x3 center of each eye. */
export type EyeBallShape =
  | "square"
  | "rounded"
  | "circle"
  | "leaf"
  | "leaf-reverse"
  | "pointed"
  | "octagon"
  | "dots"
  | "horizontal";

export interface QRGradient {
  type: "linear" | "radial";
  /** Second color; the first is `foregroundColor`. */
  color2: string;
  /** Linear gradients only, in degrees. 0 runs left to right. */
  rotation: number;
}

export interface QRLogoOptions {
  /** A data URL, so it can be embedded in SVG downloads. */
  objectUrl: string;
  sizeRatio: number;
  hideBackgroundDots: boolean;
}

export type FrameId = "none" | "bar-bottom" | "bar-top" | "outline" | "pill";

export interface QRFrame {
  id: FrameId;
  /** Caption shown in the frame, e.g. "SCAN ME". */
  text: string;
  color: string;
}

export interface QRCustomization {
  foregroundColor: string;
  /** `null` means a single solid color. */
  gradient: QRGradient | null;
  backgroundColor: string;
  transparentBackground: boolean;
  /** `null` means the eyes use the pattern color (or gradient). */
  eyeFrameColor: string | null;
  eyeBallColor: string | null;
  bodyShape: BodyShape;
  eyeFrameShape: EyeFrameShape;
  eyeBallShape: EyeBallShape;
  /** Quiet zone around the code, in modules. The QR standard recommends 4; 2 or more scans reliably. */
  margin: number;
  errorCorrectionLevel: ErrorCorrectionLevel;
  logo: QRLogoOptions | null;
  frame: QRFrame;
}

export const MAX_FRAME_TEXT_LENGTH = 24;

export const DEFAULT_FRAME: QRFrame = { id: "none", text: "SCAN ME", color: "#111827" };

export const DEFAULT_CUSTOMIZATION: QRCustomization = {
  foregroundColor: "#111827",
  gradient: null,
  backgroundColor: "#ffffff",
  transparentBackground: false,
  eyeFrameColor: null,
  eyeBallColor: null,
  bodyShape: "square",
  eyeFrameShape: "square",
  eyeBallShape: "square",
  margin: 3,
  errorCorrectionLevel: "M",
  logo: null,
  frame: DEFAULT_FRAME,
};

export const BODY_SHAPE_OPTIONS: { value: BodyShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "small-squares", label: "Mini squares" },
  { value: "rounded", label: "Rounded" },
  { value: "fluid", label: "Fluid" },
  { value: "dots", label: "Dots" },
  { value: "small-dots", label: "Small dots" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
  { value: "diamond", label: "Diamonds" },
  { value: "vertical", label: "Vertical lines" },
  { value: "horizontal", label: "Horizontal lines" },
  { value: "mosaic", label: "Mosaic" },
];

export const EYE_FRAME_SHAPE_OPTIONS: { value: EyeFrameShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "extra-rounded", label: "Extra rounded" },
  { value: "circle", label: "Circle" },
  { value: "leaf", label: "Leaf" },
  { value: "leaf-reverse", label: "Leaf, mirrored" },
  { value: "pointed", label: "Pointed" },
  { value: "octagon", label: "Octagon" },
  { value: "dotted", label: "Dotted" },
];

export const EYE_BALL_SHAPE_OPTIONS: { value: EyeBallShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
  { value: "leaf", label: "Leaf" },
  { value: "leaf-reverse", label: "Leaf, mirrored" },
  { value: "pointed", label: "Pointed" },
  { value: "octagon", label: "Octagon" },
  { value: "dots", label: "Nine dots" },
  { value: "horizontal", label: "Horizontal bars" },
];

export const ERROR_CORRECTION_OPTIONS: { value: ErrorCorrectionLevel; label: string }[] = [
  { value: "L", label: "Low (7%)" },
  { value: "M", label: "Medium (15%)" },
  { value: "Q", label: "Quartile (25%)" },
  { value: "H", label: "High (30%)" },
];

export const FRAME_OPTIONS: { value: FrameId; label: string }[] = [
  { value: "none", label: "No frame" },
  { value: "bar-bottom", label: "Label below" },
  { value: "bar-top", label: "Label above" },
  { value: "outline", label: "Outline" },
  { value: "pill", label: "Tag" },
];

/** Swatches offered for the code, eye and frame colors. All dark enough to scan on white. */
export const DARK_SWATCHES = [
  "#111827",
  "#1d4ed8",
  "#4338ca",
  "#7e22ce",
  "#be185d",
  "#b91c1c",
  "#c2410c",
  "#047857",
] as const;

/** Swatches offered for the background. All light enough for dark codes to scan on. */
export const LIGHT_SWATCHES = [
  "#ffffff",
  "#f8fafc",
  "#eff6ff",
  "#f5f3ff",
  "#fdf2f8",
  "#fef2f2",
  "#fff7ed",
  "#ecfdf5",
] as const;

export function createLogo(objectUrl: string): QRLogoOptions {
  return { objectUrl, sizeRatio: DEFAULT_LOGO_SIZE_RATIO, hideBackgroundDots: true };
}

/** The style a template sets. Logo, margin and error correction are always left alone. */
export type QRTemplateStyle = Omit<QRCustomization, "logo" | "margin" | "errorCorrectionLevel">;

export interface QRTemplate {
  name: string;
  style: QRTemplateStyle;
}

const PLAIN: QRTemplateStyle = {
  foregroundColor: "#111827",
  gradient: null,
  backgroundColor: "#ffffff",
  transparentBackground: false,
  eyeFrameColor: null,
  eyeBallColor: null,
  bodyShape: "square",
  eyeFrameShape: "square",
  eyeBallShape: "square",
  frame: DEFAULT_FRAME,
};

/** One-click starting points shown as thumbnails. Every one keeps strong contrast. */
export const QR_TEMPLATES: readonly QRTemplate[] = [
  { name: "Classic", style: PLAIN },
  {
    name: "Scan me",
    style: { ...PLAIN, frame: { id: "bar-bottom", text: "SCAN ME", color: "#111827" } },
  },
  {
    name: "Rounded blue",
    style: {
      ...PLAIN,
      foregroundColor: "#1d4ed8",
      eyeFrameColor: "#1e3a8a",
      eyeBallColor: "#1e3a8a",
      bodyShape: "rounded",
      eyeFrameShape: "extra-rounded",
      eyeBallShape: "circle",
    },
  },
  {
    name: "Ocean gradient",
    style: {
      ...PLAIN,
      foregroundColor: "#1e40af",
      gradient: { type: "linear", color2: "#0e7490", rotation: 45 },
      bodyShape: "dots",
      eyeFrameShape: "rounded",
      eyeBallShape: "rounded",
    },
  },
  {
    name: "Purple tag",
    style: {
      ...PLAIN,
      foregroundColor: "#4338ca",
      eyeFrameColor: "#7e22ce",
      eyeBallColor: "#7e22ce",
      bodyShape: "classy-rounded",
      eyeFrameShape: "leaf",
      eyeBallShape: "leaf",
      frame: { id: "pill", text: "SCAN ME", color: "#7e22ce" },
    },
  },
  {
    name: "Green outline",
    style: {
      ...PLAIN,
      foregroundColor: "#047857",
      eyeFrameColor: "#064e3b",
      eyeBallColor: "#064e3b",
      bodyShape: "fluid",
      eyeFrameShape: "extra-rounded",
      eyeBallShape: "rounded",
      frame: { id: "outline", text: "SCAN FOR MENU", color: "#047857" },
    },
  },
  {
    name: "Red label",
    style: {
      ...PLAIN,
      foregroundColor: "#b91c1c",
      eyeFrameColor: "#7f1d1d",
      eyeBallColor: "#7f1d1d",
      bodyShape: "classy",
      eyeFrameShape: "pointed",
      eyeBallShape: "pointed",
      frame: { id: "bar-top", text: "SCAN ME", color: "#b91c1c" },
    },
  },
  {
    name: "Sunset",
    style: {
      ...PLAIN,
      foregroundColor: "#be185d",
      gradient: { type: "radial", color2: "#c2410c", rotation: 0 },
      backgroundColor: "#fff7ed",
      bodyShape: "vertical",
      eyeFrameShape: "circle",
      eyeBallShape: "circle",
    },
  },
];

export function applyTemplate(current: QRCustomization, template: QRTemplate): QRCustomization {
  return { ...current, ...template.style };
}

export function isTemplateActive(current: QRCustomization, template: QRTemplate): boolean {
  const s = template.style;
  return (
    current.foregroundColor === s.foregroundColor &&
    JSON.stringify(current.gradient) === JSON.stringify(s.gradient) &&
    current.backgroundColor === s.backgroundColor &&
    current.transparentBackground === s.transparentBackground &&
    current.eyeFrameColor === s.eyeFrameColor &&
    current.eyeBallColor === s.eyeBallColor &&
    current.bodyShape === s.bodyShape &&
    current.eyeFrameShape === s.eyeFrameShape &&
    current.eyeBallShape === s.eyeBallShape &&
    current.frame.id === s.frame.id &&
    current.frame.color === s.frame.color
  );
}
