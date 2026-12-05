import { describe, expect, test } from "vite-plus/test"

import { isViewId, views } from "@/views"

describe("isViewId", () => {
  test("accepts every listed view", () => {
    for (const view of views) {
      expect(isViewId(view.id)).toBe(true)
    }
  })

  test("rejects other command values", () => {
    expect(isViewId("settings")).toBe(false)
    expect(isViewId("")).toBe(false)
  })
})
