import { expect, it } from "vitest";
import { opportunityAttackers, opportunityMisses, reachStrikers, sentinelStops, sentinelRetaliation } from "../module/scripts/core/engine/reaction.mjs";

const mover = { disposition: 1, disengaged: true };
const guard = { disposition: -1, token: "A", enters: 1, hasMeleeAttack: true, reactionAvailable: true, before: 5, after: 10, reach: 5, sentinel: true };
const others = [guard, { ...guard, token: "B", sentinel: false }];

it("overcomes Disengage on leaving reach and entering polearm reach, preserving other immunities", () => {
  for ( const select of [opportunityAttackers, reachStrikers] ) {
    expect(select(mover, others)).toEqual(["A"]);
    for ( const key of ["avoids", "teleported", "carried"] ) expect(select({ ...mover, [key]: true }, others)).toEqual([]);
    expect(select(mover, [{ ...guard, seesMover: false }])).toEqual([]);
  }
  expect(opportunityMisses(mover, others)).toHaveLength(1);
  expect(opportunityAttackers(mover, [{ ...guard, after: 5 }])).toEqual([]);
});

it("requires a settled hit on the moving token", () => {
  const hit = { step: "done", plan: { attack: true }, targets: [{ token: "A", hit: true }] };
  expect(sentinelStops(hit, "A")).toBe(true);
  expect(sentinelStops(hit, "B")).toBe(false);
  expect(sentinelStops({ ...hit, step: "undone" }, "A")).toBe(false);
  expect(sentinelStops({ ...hit, targets: [{ token: "A", hit: false }] }, "A")).toBe(false);
});

it("retaliates for attacks against someone else without Sentinel within five feet", () => {
  expect(sentinelRetaliation("A", [{ id: "B" }], 5, 5)).toBe(true);
  expect(sentinelRetaliation("A", [{ id: "B" }], 10, 5)).toBe(false);
  expect(sentinelRetaliation("A", [{ id: "A" }, { id: "B", sentinel: true }], 5, 5)).toBe(false);
});
