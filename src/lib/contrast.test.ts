import { describe, expect, it } from "vitest"
import { contrastRatio, readableOn, relativeLuminance } from "./contrast"

describe("contrast helpers (UIX-204)", () => {
  it("computes WCAG ratios", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5)
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2)
    expect(contrastRatio("#ffffff", "#2563eb")).toBeCloseTo(5.17, 2)
    expect(relativeLuminance("#fff")).toBe(1)
    expect(relativeLuminance("oklch(0.5 0.1 260)")).toBeUndefined()
  })

  it.each([
    ["#2563eb", "#ffffff"],
    ["#1d4ed8", "#ffffff"],
    ["#dc2626", "#ffffff"],
    ["#64748b", "#ffffff"],
    ["#93c5fd", "#0f172a"],
    ["#fde68a", "#0f172a"],
    ["#ffffff", "#0f172a"],
    ["#77a4f6", "#0f172a"],
  ])("picks readable text on %s", (background, expected) => {
    expect(readableOn(background)).toBe(expected)
  })

  it("always picks the candidate with the higher real ratio", () => {
    for (let i = 0; i < 500; i += 1) {
      const bg = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`
      const pick = readableOn(bg)
      const other = pick === "#ffffff" ? "#0f172a" : "#ffffff"
      expect(contrastRatio(pick, bg)!).toBeGreaterThanOrEqual(contrastRatio(other, bg)!)
    }
  })
})
