import { cn } from "../lib/utils"

/** The four layers around the shield, outside in: outline, fill, opacity and the colour of its gate. */
const LAYERS = [
  { x: 667.6, top: 27, shoulder: 146, waist: 404, low: 582.5, mid: 741.2, tip: 780.9, wide: 826.3, stroke: "#334155", fill: "#1e293b", opacity: 0.38, gate: "#64748b" },
  { x: 729, top: 75, shoulder: 171, waist: 379, low: 523, mid: 651, tip: 683, wide: 857, stroke: "#475569", fill: "#1e293b", opacity: 0.55, gate: "#64748b" },
  { x: 782.8, top: 117, shoulder: 192.8, waist: 357.2, low: 470.9, mid: 572, tip: 597.3, wide: 883.9, stroke: "#1d4ed8", fill: "#1e40af", opacity: 0.22, gate: "#2563eb" },
  { x: 831.4, top: 155, shoulder: 212.6, waist: 337.4, low: 423.8, mid: 500.6, tip: 519.8, wide: 908.2, stroke: "#2563eb", fill: "#1e40af", opacity: 0.42, gate: "#2563eb" },
] as const

const CENTER = 985
const mirror = (x: number) => 2 * CENTER - x

/** Which part of the drawing a panel shows. It is cut, never squeezed, and stays at its side. */
const VIEW = {
  right: { viewBox: "603 -1 500 640", align: "xMaxYMid slice", from: 630 },
  left: { viewBox: "867 -1 500 640", align: "xMinYMid slice", from: 630 },
  band: { viewBox: "230 30 975 500", align: "xMaxYMid slice", from: 352 },
} as const

/**
 * The shield behind its layers, with a line that passes them all: the picture of
 * the v0.2 release cover. It sits at the outer side of its panel, so
 * the layers run off the edge, and the line comes from the side of the form.
 * `band` is the wide strip above the form on a phone. Decoration only.
 */
function LayeredShield({ side = "right", className }: { side?: keyof typeof VIEW; className?: string }) {
  const { viewBox, align, from } = VIEW[side]
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={align}
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-side={side}
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
      style={{ background: "#0f172a" }}
    >
      <g transform={side === "left" ? `translate(${2 * CENTER} 0) scale(-1 1)` : undefined}>
        {LAYERS.map((l) => (
          <path
            key={`fill-${l.x}`}
            d={`M${CENTER} ${l.top}L${mirror(l.x)} ${l.shoulder}V${l.waist}C${mirror(l.x)} ${l.low} ${mirror(l.wide)} ${l.mid} ${CENTER} ${l.tip}C${l.wide} ${l.mid} ${l.x} ${l.low} ${l.x} ${l.waist}V${l.shoulder}Z`}
            fill={l.fill}
            fillOpacity={l.opacity}
          />
        ))}
        <g strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {LAYERS.map((l) => (
            <g key={`line-${l.x}`}>
              <path
                d={`M${l.x} 291V${l.waist}C${l.x} ${l.low} ${l.wide} ${l.mid} ${CENTER} ${l.tip}C${mirror(l.wide)} ${l.mid} ${mirror(l.x)} ${l.low} ${mirror(l.x)} ${l.waist}V${l.shoulder}L${CENTER} ${l.top}L${l.x} ${l.shoulder}V259`}
                stroke={l.stroke}
              />
              <path d={`M${l.x - 8} 259H${l.x + 8}M${l.x - 8} 291H${l.x + 8}`} stroke={l.gate} />
            </g>
          ))}
        </g>
        {/* The two halves of the logo. Mirrored, they trade colours: the dark one stays on the left. */}
        <path d="M985 191V446.4C931.2 432.9 877.5 379.2 877.5 318.7V231.3Z" fill={side === "left" ? "#2563eb" : "#1e40af"} />
        <path d="M985 191L1092.5 231.3V318.7C1092.5 379.2 1038.8 432.9 985 446.4Z" fill={side === "left" ? "#1e40af" : "#2563eb"} />
        <path d={`M${from} 275H877`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <circle cx={from} cy="275" r="7" fill="#fff" />
        <circle cx="877.5" cy="275" r="7" fill="#fff" />
      </g>
    </svg>
  )
}

export { LayeredShield }
