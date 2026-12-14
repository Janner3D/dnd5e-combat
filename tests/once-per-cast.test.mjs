import { maximizeBlight } from "../module/scripts/adapter/spells/once-per-cast.mjs";
import { describe, it, expect, vi } from "vitest";
import { castIdOf, splitRuleBonus } from "../module/scripts/core/spells/once-per-cast.mjs";
import { validateEntry } from "../module/scripts/core/content/content.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";

describe("#291 (§569) once per cast", () => {
  it("a cast is its first usage message: chained rays and leaps point to it", () => {
    expect(castIdOf({ id: "first" })).toBe("first");
    expect(castIdOf({ id: "ray2", projectileOf: "first" })).toBe("first");
    expect(castIdOf({ id: "leap1", leapOf: "first" })).toBe("first");
    expect(castIdOf(null)).toBe(null);
  });

  it("a limited rule bonus stays on the first roll of the cast, leaves the later ones", () => {
    const affinity = { value: "@abilities.cha.mod", key: "elemental-affinity-fire" };
    const other = { value: "1d4", key: null };
    const keyOf = r => r.key;
    const first = splitRuleBonus([affinity, other], { keyOf, isSpent: () => false });
    expect(first).toEqual({ formula: "@abilities.cha.mod + 1d4", taken: ["elemental-affinity-fire"], dropped: [] });
    const later = splitRuleBonus([affinity, other], { keyOf, isSpent: k => k === "elemental-affinity-fire" });
    expect(later).toEqual({ formula: "1d4", taken: [], dropped: [affinity] });
    expect(splitRuleBonus([affinity], { keyOf, isSpent: () => true }).formula).toBe("");
    expect(splitRuleBonus([], { keyOf, isSpent: () => false })).toEqual({ formula: "", taken: [], dropped: [] });
  });

  it("Elemental Affinity: the engine's bonus once per cast, the Handbook 3.0.0 features limited", () => {
    expect(CONTENT["elemental-affinity"].triggers.every(t => t.oncePerCast === true)).toBe(true);
    for ( const type of ["acid", "cold", "fire", "lightning", "poison"] ) {
      expect(CONTENT[`elemental-affinity-${type}`]).toEqual({ oncePerCastRules: true });
    }
    expect(validateEntry({ oncePerCastRules: true })).toEqual([]);
    expect(validateEntry({ oncePerCastRules: "yes" })).toEqual(["oncePerCastRules: true or absent"]);
  });
});

it("Blight maximizes dice before save reduction only for a captured plant creature", () => {
  const plant = { actor: { type: "npc", system: { details: { type: { value: "plant" } } } } };
  const cast = { system: { targets: [{ token: "Plant" }] } };
  const config = { subject: { item: { type: "spell", system: { identifier: "blight" } } }, rolls: [{ parts: ["9d8", "+ 2"] }] };
  vi.stubGlobal("game", { settings: { get: () => null }, modules: new Map(), messages: new Map([["cast", cast]]), user: { targets: [] } });
  vi.stubGlobal("fromUuidSync", uuid => uuid === "Plant" ? plant : null);
  try {
    maximizeBlight(config, "cast", [{ token: "Other" }]);
    expect(config.rolls[0].parts).toEqual(["(9*8)", "+ 2"]);
    config.rolls[0].parts = ["8d8"];
    config.subject.item.system.source = { rules: "2024" };
    maximizeBlight(config, "cast");
    expect(config.rolls[0].parts).toEqual(["8d8"]);
    config.subject.item.system.source.rules = "2014";
    plant.flags = { "dnd5e-combat": { object: true } };
    maximizeBlight(config, "cast");
    expect(config.rolls[0].parts).toEqual(["8d8"]);
    plant.flags = {};
    plant.actor.system.details.type.value = "humanoid";
    maximizeBlight(config, "cast");
    expect(config.rolls[0].parts).toEqual(["8d8"]);
  } finally { vi.unstubAllGlobals(); }
});
