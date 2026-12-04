import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { toasterProps, useColorMode } from "./toaster"

describe("toaster (UIX-209)", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("follows the .dark class on <html>", async () => {
    const { result } = renderHook(() => useColorMode())
    expect(result.current).toBe("light")

    await act(async () => {
      document.documentElement.classList.add("dark")
      await Promise.resolve()
    })
    expect(result.current).toBe("dark")
  })

  it("shares one container configuration", () => {
    expect(toasterProps).toMatchObject({ position: "bottom-right", autoClose: 5000, hideProgressBar: true })
  })
})
