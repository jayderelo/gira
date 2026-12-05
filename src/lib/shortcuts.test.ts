import { describe, expect, test } from "vite-plus/test"

import { isCommandPaletteShortcut } from "@/lib/shortcuts"

const noModifiers = {
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
}

describe("isCommandPaletteShortcut", () => {
  test("matches Ctrl+K", () => {
    expect(
      isCommandPaletteShortcut({ ...noModifiers, key: "k", ctrlKey: true })
    ).toBe(true)
  })

  test("matches Ctrl+K with Caps Lock on", () => {
    expect(
      isCommandPaletteShortcut({ ...noModifiers, key: "K", ctrlKey: true })
    ).toBe(true)
  })

  test("ignores K without Ctrl", () => {
    expect(isCommandPaletteShortcut({ ...noModifiers, key: "k" })).toBe(false)
  })

  test("ignores Ctrl+K with other modifiers", () => {
    expect(
      isCommandPaletteShortcut({
        ...noModifiers,
        key: "k",
        ctrlKey: true,
        shiftKey: true,
      })
    ).toBe(false)
    expect(
      isCommandPaletteShortcut({
        ...noModifiers,
        key: "k",
        ctrlKey: true,
        altKey: true,
      })
    ).toBe(false)
  })
})
