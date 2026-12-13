"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Calendar,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Star,
  Upload,
  User,
  Utensils,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  BODY_SHAPE_OPTIONS,
  DARK_SWATCHES,
  ERROR_CORRECTION_OPTIONS,
  EYE_BALL_SHAPE_OPTIONS,
  EYE_FRAME_SHAPE_OPTIONS,
  FRAME_OPTIONS,
  LIGHT_SWATCHES,
  MAX_FRAME_TEXT_LENGTH,
  QR_TEMPLATES,
  applyTemplate,
  createLogo,
  isTemplateActive,
  type QRCustomization,
} from "@/lib/qr/customization";
import { MAX_LOGO_SIZE_RATIO, MIN_LOGO_SIZE_RATIO } from "@/lib/qr/logo-safety";
import { validateLogoFile } from "@/lib/qr/logo-validation";
import { checkScanContrast } from "@/lib/qr/contrast";
import { renderToCanvas } from "@/lib/qr/render";
import { OptionGroup } from "./option-group";
import { BodyGlyph, EyeBallGlyph, EyeFrameGlyph, FrameGlyph } from "./style-glyphs";

interface CustomizationPanelProps {
  value: QRCustomization;
  onChange: (next: QRCustomization) => void;
}

/**
 * All design settings in one sheet. Every setting is visible from the start;
 * only fields that depend on a choice (frame text, logo size, a second
 * gradient color) appear once that choice is made.
 */
export function CustomizationPanel({ value, onChange }: CustomizationPanelProps) {
  return (
    <div className="divide-y divide-border border-t border-border">
      <SettingRow title="Template">
        <TemplatePicker value={value} onChange={onChange} />
      </SettingRow>
      <SettingRow title="Frame">
        <FrameSection value={value} onChange={onChange} />
      </SettingRow>
      <ColorRows value={value} onChange={onChange} />
      <SettingRow title="Logo">
        <LogoSection value={value} onChange={onChange} />
      </SettingRow>
      <SettingRow title="Pattern">
        <OptionGroup
          name="qr-body-shape"
          legend="Pattern shape"
          hideLegend
          variant="tiles"
          value={value.bodyShape}
          options={BODY_SHAPE_OPTIONS.map((option) => ({ ...option, icon: <BodyGlyph shape={option.value} /> }))}
          onChange={(bodyShape) => onChange({ ...value, bodyShape })}
        />
      </SettingRow>
      <SettingRow title="Corner frame">
        <OptionGroup
          name="qr-eye-frame-shape"
          legend="Corner frame shape"
          hideLegend
          variant="tiles"
          value={value.eyeFrameShape}
          options={EYE_FRAME_SHAPE_OPTIONS.map((option) => ({
            ...option,
            icon: <EyeFrameGlyph shape={option.value} />,
          }))}
          onChange={(eyeFrameShape) => onChange({ ...value, eyeFrameShape })}
        />
      </SettingRow>
      <SettingRow title="Corner dot">
        <OptionGroup
          name="qr-eye-ball-shape"
          legend="Corner dot shape"
          hideLegend
          variant="tiles"
          value={value.eyeBallShape}
          options={EYE_BALL_SHAPE_OPTIONS.map((option) => ({
            ...option,
            icon: <EyeBallGlyph shape={option.value} />,
          }))}
          onChange={(eyeBallShape) => onChange({ ...value, eyeBallShape })}
        />
      </SettingRow>
      <ReliabilityRows value={value} onChange={onChange} />
    </div>
  );
}

/** One line of the sheet: the setting's name on the left, its controls on the right. */
function SettingRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-5 gap-y-2 py-3 md:grid-cols-[6.5rem_minmax(0,1fr)]">
      <h3 className="text-sm font-medium text-foreground md:pt-2">{title}</h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const TEMPLATE_SAMPLE = "https://example.com";

/** Real, rendered thumbnails of each template, drawn once with sample content. */
function TemplatePicker({ value, onChange }: CustomizationPanelProps) {
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    async function renderAll() {
      const entries = await Promise.all(
        QR_TEMPLATES.map(async (template) => {
          const canvas = await renderToCanvas(TEMPLATE_SAMPLE, { ...applyTemplate(value, template), logo: null }, 160);
          return [template.name, canvas.toDataURL("image/png")] as const;
        }),
      );
      if (!cancelled) setThumbnails(Object.fromEntries(entries));
    }
    void renderAll();
    return () => {
      cancelled = true;
    };
    // Thumbnails only depend on the fixed templates, not on later edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {QR_TEMPLATES.map((template) => {
          const active = isTemplateActive(value, template);
          return (
            <button
              key={template.name}
              type="button"
              aria-pressed={active}
              aria-label={`Template: ${template.name}`}
              title={template.name}
              onClick={() => onChange(applyTemplate(value, template))}
              className={cn(
                "flex aspect-square cursor-pointer items-center justify-center rounded-lg border bg-plate p-1.5 transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                active ? "border-primary shadow-[inset_0_0_0_1px_var(--primary)]" : "border-border hover:border-input",
              )}
            >
              {thumbnails[template.name] ? (
                // eslint-disable-next-line @next/next/no-img-element -- generated in the browser as a data URL
                <img src={thumbnails[template.name]} alt="" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="size-full animate-pulse rounded bg-muted" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FrameSection({ value, onChange }: CustomizationPanelProps) {
  const frame = value.frame;
  return (
    <section className="space-y-4">
      <OptionGroup
        name="qr-frame"
        legend="Frame"
        hideLegend
        variant="tiles"
        value={frame.id}
        options={FRAME_OPTIONS.map((option) => ({ ...option, icon: <FrameGlyph type={option.value} /> }))}
        onChange={(id) => onChange({ ...value, frame: { ...frame, id } })}
      />
      {frame.id !== "none" && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,14rem)_1fr]">
          <div className="space-y-2">
            <Label htmlFor="qr-frame-text">Frame text</Label>
            <Input
              id="qr-frame-text"
              value={frame.text}
              maxLength={MAX_FRAME_TEXT_LENGTH}
              placeholder="SCAN ME"
              onChange={(event) => onChange({ ...value, frame: { ...frame, text: event.target.value } })}
            />
          </div>
          <SwatchRow
            id="qr-frame-color"
            label="Frame color"
            value={frame.color}
            swatches={DARK_SWATCHES}
            onChange={(color) => onChange({ ...value, frame: { ...frame, color } })}
          />
        </div>
      )}
    </section>
  );
}

interface IconLogo {
  name: string;
  icon: LucideIcon;
  color: string;
}

const ICON_LOGOS: readonly IconLogo[] = [
  { name: "Website", icon: Globe, color: "#2563eb" },
  { name: "Wi-Fi", icon: Wifi, color: "#0f172a" },
  { name: "Phone", icon: Phone, color: "#16a34a" },
  { name: "Email", icon: Mail, color: "#dc2626" },
  { name: "Chat", icon: MessageCircle, color: "#22c55e" },
  { name: "Location", icon: MapPin, color: "#ea580c" },
  { name: "Menu", icon: Utensils, color: "#b45309" },
  { name: "Shop", icon: ShoppingBag, color: "#7c3aed" },
  { name: "Event", icon: Calendar, color: "#0891b2" },
  { name: "Review", icon: Star, color: "#eab308" },
  { name: "Contact", icon: User, color: "#475569" },
  { name: "Heart", icon: Heart, color: "#e11d48" },
];

/** Turns a rendered Lucide icon into a round, colored logo image (data URL). */
function iconLogoDataUrl(svg: SVGSVGElement, color: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${color}"/><g transform="translate(24 24) scale(2.1667)" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg.innerHTML}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

function LogoSection({ value, onChange }: CustomizationPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isValidatingLogo, setIsValidatingLogo] = useState(false);

  function releaseCurrentLogo() {
    if (value.logo?.objectUrl.startsWith("blob:")) {
      URL.revokeObjectURL(value.logo.objectUrl);
    }
  }

  function setLogoUrl(url: string) {
    releaseCurrentLogo();
    onChange({ ...value, logo: createLogo(url) });
  }

  async function handleLogoSelected(file: File | undefined) {
    if (!file) return;
    setIsValidatingLogo(true);
    const result = await validateLogoFile(file);
    setIsValidatingLogo(false);

    if (!result.ok) {
      toast.error(result.error);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setLogoUrl(result.objectUrl);
  }

  function removeLogo() {
    releaseCurrentLogo();
    onChange({ ...value, logo: null });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <section className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        id="qr-logo-upload"
        aria-describedby="qr-logo-hint"
        onChange={(event) => void handleLogoSelected(event.target.files?.[0])}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isValidatingLogo}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload aria-hidden="true" />
          {isValidatingLogo ? "Checking image…" : "Upload logo"}
        </Button>
        <p id="qr-logo-hint" className="text-xs text-muted-foreground">
          PNG, JPEG or WebP, up to 5 MB. Stays on your device.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ICON_LOGOS.map((logo) => (
          <button
            key={logo.name}
            type="button"
            aria-label={`Use ${logo.name} icon as logo`}
            title={logo.name}
            onClick={(event) => {
              const svg = event.currentTarget.querySelector("svg");
              if (svg) setLogoUrl(iconLogoDataUrl(svg, logo.color));
            }}
            className="grid size-9 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none dark:ring-1 dark:ring-white/25"
            style={{ backgroundColor: logo.color }}
          >
            <logo.icon className="size-4.5" aria-hidden="true" />
          </button>
        ))}
      </div>
      {value.logo && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object/data URL */}
            <img
              src={value.logo.objectUrl}
              alt="Selected logo preview"
              className="size-10 rounded border bg-plate object-contain p-0.5"
            />
            <p className="flex-1 text-xs text-muted-foreground">
              Error correction is set to at least &ldquo;Quartile (25%)&rdquo; while a logo is present, so the code
              still scans.
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={removeLogo}>
              <X aria-hidden="true" />
              Remove
            </Button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="qr-logo-size">Logo size</Label>
              <span className="text-xs text-muted-foreground">{Math.round(value.logo.sizeRatio * 100)}%</span>
            </div>
            <Slider
              id="qr-logo-size"
              value={[value.logo.sizeRatio]}
              min={MIN_LOGO_SIZE_RATIO}
              max={MAX_LOGO_SIZE_RATIO}
              step={0.01}
              onValueChange={(next) => {
                const nextRatio = Array.isArray(next) ? next[0] : next;
                if (value.logo) {
                  onChange({ ...value, logo: { ...value.logo, sizeRatio: nextRatio ?? value.logo.sizeRatio } });
                }
              }}
              aria-label="Logo size"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="qr-logo-bg">Clear the pattern behind the logo</Label>
            <Switch
              id="qr-logo-bg"
              checked={value.logo.hideBackgroundDots}
              onCheckedChange={(checked) =>
                value.logo && onChange({ ...value, logo: { ...value.logo, hideBackgroundDots: checked } })
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}

function contrastVerdict(value: QRCustomization) {
  if (value.transparentBackground) return null;
  const colors = [value.foregroundColor, value.gradient?.color2].filter((c): c is string => Boolean(c));
  const verdicts = colors.map((color) => checkScanContrast(color, value.backgroundColor));
  return verdicts.find((v) => v.level === "bad") ?? verdicts.find((v) => v.level === "warn") ?? verdicts[0];
}

function ColorRows({ value, onChange }: CustomizationPanelProps) {
  const customEyes = value.eyeFrameColor != null || value.eyeBallColor != null;
  const gradient = value.gradient;

  return (
    <>
      <SettingRow title="Color">
        <div className="space-y-3">
          <OptionGroup
            name="qr-pattern-fill"
            legend="Pattern color"
            hideLegend
            value={gradient ? gradient.type : "solid"}
            options={[
              { value: "solid", label: "Single color" },
              { value: "linear", label: "Linear gradient" },
              { value: "radial", label: "Radial gradient" },
            ]}
            onChange={(mode) =>
              onChange({
                ...value,
                gradient:
                  mode === "solid"
                    ? null
                    : { type: mode, color2: gradient?.color2 ?? "#1d4ed8", rotation: gradient?.rotation ?? 45 },
              })
            }
          />
          <SwatchRow
            id="qr-fg-color"
            label={gradient ? "Start color" : "Color"}
            value={value.foregroundColor}
            swatches={DARK_SWATCHES}
            onChange={(foregroundColor) => onChange({ ...value, foregroundColor })}
            compactLegend
            hideLegend={!gradient}
          />
          {gradient && (
            <>
              <SwatchRow
                id="qr-gradient-color"
                label="End color"
                value={gradient.color2}
                swatches={DARK_SWATCHES}
                onChange={(color2) => onChange({ ...value, gradient: { ...gradient, color2 } })}
                compactLegend
              />
              {gradient.type === "linear" && (
                <div className="max-w-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="qr-gradient-rotation">Angle</Label>
                    <span className="text-xs text-muted-foreground">{gradient.rotation}°</span>
                  </div>
                  <Slider
                    id="qr-gradient-rotation"
                    value={[gradient.rotation]}
                    min={0}
                    max={360}
                    step={15}
                    onValueChange={(next) => {
                      const rotation = Array.isArray(next) ? next[0] : next;
                      onChange({ ...value, gradient: { ...gradient, rotation: rotation ?? gradient.rotation } });
                    }}
                    aria-label="Gradient angle"
                  />
                </div>
              )}
            </>
          )}
          <CheckboxRow
            id="qr-custom-eyes"
            label="Use different colors for the corners"
            checked={customEyes}
            onChange={(checked) =>
              onChange({
                ...value,
                eyeFrameColor: checked ? value.foregroundColor : null,
                eyeBallColor: checked ? value.foregroundColor : null,
              })
            }
          />
          {customEyes && (
            <>
              <SwatchRow
                id="qr-eye-frame-color"
                label="Corner frame color"
                value={value.eyeFrameColor ?? value.foregroundColor}
                swatches={DARK_SWATCHES}
                onChange={(eyeFrameColor) => onChange({ ...value, eyeFrameColor })}
                compactLegend
              />
              <SwatchRow
                id="qr-eye-ball-color"
                label="Corner dot color"
                value={value.eyeBallColor ?? value.foregroundColor}
                swatches={DARK_SWATCHES}
                onChange={(eyeBallColor) => onChange({ ...value, eyeBallColor })}
                compactLegend
              />
            </>
          )}
        </div>
        <ContrastNote value={value} />
      </SettingRow>
      <SettingRow title="Background">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <SwatchRow
            id="qr-bg-color"
            label="Background color"
            hideLegend
            value={value.backgroundColor}
            swatches={LIGHT_SWATCHES}
            onChange={(backgroundColor) => onChange({ ...value, backgroundColor, transparentBackground: false })}
          />
          <CheckboxRow
            id="qr-transparent-bg"
            label="Transparent"
            checked={value.transparentBackground}
            onChange={(transparentBackground) => onChange({ ...value, transparentBackground })}
          />
        </div>
        {value.transparentBackground && (
          <p className="mt-2 text-xs text-muted-foreground">Place the code on a light surface so it scans.</p>
        )}
      </SettingRow>
    </>
  );
}

/** Speaks up only when the chosen colors make the code hard to scan. */
function ContrastNote({ value }: { value: QRCustomization }) {
  const verdict = contrastVerdict(value);
  if (!verdict || verdict.level === "good") return null;
  return (
    <p
      role="status"
      className={cn(
        "mt-3 flex items-start gap-1.5 text-sm",
        verdict.level === "bad" ? "text-destructive" : "text-brand-warning",
      )}
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {verdict.message}
    </p>
  );
}

function CheckboxRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex w-fit cursor-pointer items-center gap-2 text-sm text-body">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer rounded border-input accent-primary"
      />
      {label}
    </label>
  );
}

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

/** A row of preset swatches plus a custom picker and an editable hex value. */
function SwatchRow({
  id,
  label,
  value,
  swatches,
  onChange,
  compactLegend = false,
  hideLegend = false,
}: {
  id: string;
  label: string;
  value: string;
  swatches: readonly string[];
  onChange: (color: string) => void;
  /** Smaller, muted legend for rows nested under another heading. */
  compactLegend?: boolean;
  /** Hide the legend visually when a row heading already names the row. */
  hideLegend?: boolean;
}) {
  const [draft, setDraft] = useState(value);
  // Keep the text field in sync when the color changes elsewhere (a swatch, a template).
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(value);
  }

  const normalized = value.toLowerCase();
  return (
    <fieldset>
      <legend
        className={
          hideLegend
            ? "sr-only"
            : cn("mb-2", compactLegend ? "text-xs text-muted-foreground" : "text-sm font-medium text-foreground")
        }
      >
        {label}
      </legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {swatches.map((swatch) => {
          const selected = swatch.toLowerCase() === normalized;
          return (
            <button
              key={swatch}
              type="button"
              aria-label={swatch}
              aria-pressed={selected}
              onClick={() => onChange(swatch)}
              className={cn(
                "size-8 cursor-pointer rounded-md border focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                selected ? "border-primary ring-2 ring-primary ring-offset-1" : "border-black/10 dark:border-white/20",
              )}
              style={{ backgroundColor: swatch }}
            />
          );
        })}
        <div className="ml-1 flex h-8 items-center gap-2 rounded-md border border-input bg-card pr-2 pl-1">
          <span
            className="relative size-6 overflow-hidden rounded border border-black/10 dark:border-white/20"
            style={{ backgroundColor: value }}
          >
            <input
              id={id}
              type="color"
              value={value}
              aria-label={`${label}, custom`}
              onChange={(event) => onChange(event.target.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </span>
          <input
            type="text"
            value={draft}
            aria-label={`${label}, hex value`}
            spellCheck={false}
            maxLength={7}
            onChange={(event) => {
              const raw = event.target.value;
              const next = raw.startsWith("#") ? raw : `#${raw}`;
              setDraft(next);
              if (HEX_PATTERN.test(next)) onChange(next.toLowerCase());
            }}
            className="w-[4.5rem] bg-transparent font-mono text-xs uppercase outline-none"
          />
        </div>
      </div>
    </fieldset>
  );
}

function ReliabilityRows({ value, onChange }: CustomizationPanelProps) {
  return (
    <>
      <SettingRow title="Error correction">
        <OptionGroup
          name="qr-error-correction"
          legend="Error correction"
          hideLegend
          value={value.errorCorrectionLevel}
          options={ERROR_CORRECTION_OPTIONS}
          onChange={(errorCorrectionLevel) => onChange({ ...value, errorCorrectionLevel })}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Higher levels still scan when part of the code is damaged or covered.
        </p>
      </SettingRow>
      <SettingRow title="Margin">
        <div className="flex max-w-sm items-center gap-4 md:h-9">
          <Slider
            id="qr-margin"
            className="flex-1"
            value={[value.margin]}
            min={0}
            max={6}
            step={0.5}
            onValueChange={(next) => {
              const nextMargin = Array.isArray(next) ? next[0] : next;
              onChange({ ...value, margin: nextMargin ?? value.margin });
            }}
            aria-label="Margin"
          />
          <span className="w-20 text-xs text-muted-foreground">
            {value.margin} {value.margin === 1 ? "module" : "modules"}
          </span>
        </div>
      </SettingRow>
    </>
  );
}
