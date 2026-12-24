import test from "node:test"
import assert from "node:assert/strict"
import { metrics, selectDeals, type Deal } from "./pipeline.ts"

const deals: Deal[] = [
  { id: 1, title: "Portal", company: "Kite", amount: 880, stage: "new", note: "" },
  { id: 2, title: "Website", company: "Loom", amount: 200, stage: "won", note: "" },
]

test("moving a deal to won transfers its value out of the open pipeline", () => {
  assert.deepEqual(metrics(deals), { count: 1, pipeline: 880, won: 200 })
  assert.deepEqual(metrics([{ ...deals[0], stage: "won" }, deals[1]]), { count: 0, pipeline: 0, won: 1080 })
})

test("search matches companies and titles, ignoring case and outer spaces", () => {
  assert.deepEqual(selectDeals(deals, "  kite "), [deals[0]])
  assert.deepEqual(selectDeals(deals, "SITE"), [deals[1]])
  assert.deepEqual(metrics(selectDeals(deals, "absent")), { count: 0, pipeline: 0, won: 0 })
})
