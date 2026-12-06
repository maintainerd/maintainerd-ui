import { describe, expect, it } from "vitest"
import * as ui from "../src/index"

/* 0.2.0 exports what both auth apps kept as local copies (UIX-210, UIX-111, UIX-116).
   Removing one of these is a breaking change; see RELEASING.md. */
describe("public surface (0.2.0)", () => {
  it.each([
    "AppSplash",
    "RouteProgress",
    "TableSkeleton",
    "ListSkeleton",
    "FormSkeleton",
    "DetailHeaderSkeleton",
    "StatusMessage",
    "readableOn",
    "contrastRatio",
    "relativeLuminance",
    "toasterProps",
    "useColorMode",
  ])("exports %s", (name) => {
    expect(ui).toHaveProperty(name)
  })
})
