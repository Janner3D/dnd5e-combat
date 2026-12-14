import { freshBudget, movementAllowance } from "../module/scripts/core/turn/turn.mjs";
import { expect, it } from "vitest";
import { opportunityAttackers, opportunityMisses, reachStrikers, sentinelStops, sentinelRetaliation, reachCrossings, reactionBoundary, opportunityOutcome, opportunityProtection } from "../module/scripts/core/engine/reaction.mjs";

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

it("groups attacks by the reach actually crossed, even for multiple melee reaches", () => {
  expect(reachCrossings([5, 10, 15], [10, 5, 5])).toEqual([{ at: 0, reach: 5 }, { at: 1, reach: 10 }]);
  expect(reachCrossings([15, 10, 5], [5, 10], true)).toEqual([{ at: 1, reach: 10 }, { at: 2, reach: 5 }]);
  expect(reachCrossings([5, 10], [10])).toEqual([]);
});

it("pauses on entry, bundles simultaneous arrivals and checks departures only on resumption", () => {
  const before = { leaves: true, at: 0 };
  const arrivals = [{ enters: true, at: 2 }, { ready: true, at: 2 }];
  const exit = { leaves: true, at: 2 };
  expect(reactionBoundary([before, ...arrivals, exit])).toMatchObject({ before: [before], at: 2, events: arrivals });
  expect(reactionBoundary([exit])).toMatchObject({ at: 2, events: [] });
  expect(reactionBoundary([before])).toBeNull();
});

it("preserves explicit movement protection independently of Disengage and resets it next turn", () => {
  const b = { ...freshBudget(), disengaged: true, avoidsOpportunity: true };
  const protectedMover = { ...mover, ...opportunityProtection(b, false) };
  expect(opportunityAttackers(protectedMover, others)).toEqual([]);
  expect(reachStrikers(protectedMover, others)).toEqual([]);
  expect(opportunityProtection(freshBudget(), false)).toEqual({ disengaged: false, avoids: false });
});

it("does not turn banked movement into positive speed after a halt", () => {
  expect(movementAllowance({ ...freshBudget(), dashed: true, bonusMove: 15 }, 0)).toBe(0);
});

it("recognizes a late confirmed hit before damage and ignores unresolved defenses or unrelated messages", () => {
  const hit = { origin: "A", step: "awaitingRolls", plan: { attack: true }, targets: [{ token: "T", hit: true }] };
  expect(opportunityOutcome(hit, "A", "T", true)).toBe("halt");
  expect(opportunityOutcome(hit, "B", "T", true)).toBeNull();
  expect(opportunityOutcome(hit, "A", "T", false)).toBeNull();
  expect(opportunityOutcome({ ...hit, step: "awaitingReaction" }, "A", "T", true)).toBeNull();
  expect(opportunityOutcome({ ...hit, step: "missed" }, "A", "T", true)).toBe("continue");
  expect(opportunityOutcome({ ...hit, step: "done", targets: [{ token: "T", hit: true, unaffected: true }] }, "A", "T", true)).toBe("continue");
});
