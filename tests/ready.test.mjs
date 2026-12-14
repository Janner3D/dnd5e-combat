import { describe, it, expect } from "vitest";
import { readyOption, readyOptionsOf, readyNeedsSlot } from "../module/scripts/adapter/turn/ready.mjs";
import { readyDebit, readyPlanOf, readyTriggered, readyReach, READY_TRIGGERS } from "../module/scripts/core/turn/ready.mjs";

const plan = (over={}) => ({ activity: "Actor.a.Item.b.Activity.c", name: "Épée longue", trigger: "enters", target: null, reach: { value: 5, units: "ft" }, ...over });
const ok = { enemies: true, reactionAvailable: true, incapacitated: false, sees: true };

describe("§211 Se tenir prêt", () => {
  it("lit le plan du budget, pas un simple « prêt »", () => {
    expect(readyPlanOf({ readied: true })).toBeNull();
    expect(readyPlanOf({ readied: false })).toBeNull();
    expect(readyPlanOf({ readied: plan() })?.name).toBe("Épée longue");
    expect(readyPlanOf({ readied: plan({ trigger: "dort" }) })).toBeNull();
    expect(READY_TRIGGERS).toEqual(["enters", "attacks", "casts"]);
  });

  it("déclenche sur le bon évènement, contre un ennemi, avec la Réaction", () => {
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, ok)).toBe(true);
    expect(readyTriggered(plan(), { kind: "attacks", source: "T1" }, ok)).toBe(false);
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, { ...ok, enemies: false })).toBe(false);
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, { ...ok, reactionAvailable: false })).toBe(false);
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, { ...ok, incapacitated: true })).toBe(false);
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, { ...ok, sees: false })).toBe(false);
    expect(readyTriggered(plan(), { kind: "enters", source: "T1" }, { ...ok, sees: null })).toBe(true);
  });

  it("une créature désignée : elle seule déclenche", () => {
    expect(readyTriggered(plan({ target: "T1" }), { kind: "enters", source: "T1" }, ok)).toBe(true);
    expect(readyTriggered(plan({ target: "T1" }), { kind: "enters", source: "T2" }, ok)).toBe(false);
  });

  it("portée : allonge, portée normale, contact, personnelle, illimitée", () => {
    expect(readyReach({ melee: true, reach: 10, range: { units: "ft" } })).toEqual({ value: 10, units: "ft" });
    expect(readyReach({ melee: false, range: { value: 80, units: "ft" } })).toEqual({ value: 80, units: "ft" });
    expect(readyReach({ melee: false, range: { units: "touch" } })).toEqual({ value: 5, units: "ft" });
    expect(readyReach({ melee: false, range: { units: "self" }, template: { size: 15, units: "ft" } })).toEqual({ value: 15, units: "ft" });
    expect(readyReach({ melee: false, range: { value: null, units: "any" } })).toBeNull();
  });
});

it("uses effective activation time, and only prepares a slot for casts that need one", () => {
  const item = { type: "spell", name: "Magic Missile", system: { method: "atwill", level: 1 } };
  const cast = { item, type: "damage", uuid: "cast", activation: { type: "action" } };
  item.system.activities = [cast, { ...cast, uuid: "reaction", activation: { type: "reaction" } }];
  expect(readyOptionsOf({ items: [item] })).toMatchObject([{ activity: "cast", needsSlot: false }]);
  item.system.method = "innate";
  expect(readyNeedsSlot(cast)).toBe(false);
  item.system.method = "spell";
  expect(readyNeedsSlot(cast)).toBe(true);
  expect(readyNeedsSlot({ ...cast, consumption: { spellSlot: false } })).toBe(false);
  expect(readyNeedsSlot({ ...cast, requiresSpellSlot: false })).toBe(false);
});
it("readied spell release never takes another slot, including for slotless spell use", () => {
  expect(readyOption(plan({ held: "hold" })).usage.consume.spellSlot).toBe(false);
  expect(readyOption(plan({ held: "hold", slot: "pact" })).usage).toEqual({ consume: { spellSlot: false }, spell: { slot: "pact" } });
  expect(readyOption(plan()).usage).toBe(null);
});

it("charges one action for a direct Ready, never an extra Haste action or reaction", () => {
  const before = { action: 1, limited: 1, reaction: 1 };
  expect(readyDebit(before, false)).toBeNull();
  const after = readyDebit(before, true);
  expect(after).toEqual({ ...before, action: 0, readied: true });
  expect(readyDebit(after, true)).toBeNull();
});
