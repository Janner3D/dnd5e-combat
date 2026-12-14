import { SHIPPED, REVISED_ONLY } from "../module/scripts/content/index.mjs";
import { contentOf } from "../module/scripts/adapter/content/content.mjs";
import { hasHeroic, heroicMode } from "../module/scripts/adapter/rolls/heroic.mjs";
import { MACROS } from "../tools/macros/index.mjs";
import { describe, expect, it, vi } from "vitest";
import { cannotReact } from "../module/scripts/core/turn/reaction-loss.mjs";
import { conditionUseIssues } from "../module/scripts/core/effects/conditions.mjs";
import { untrainedArmor, armorHampers } from "../module/scripts/adapter/items/armor-training.mjs";
import { heavyTooWeak } from "../module/scripts/adapter/effects/conditions.mjs";
import { costFor } from "../module/scripts/adapter/turn/turn.mjs";
import { clearSurprise } from "../module/scripts/runtime/health/knockout.mjs";
import { preferredSummonUuid, rollSummonInitiative } from "../module/scripts/adapter/summons/summons.mjs";

describe("Legacy Core 2014 integration", () => {
  it("blocks actions and reactions until the surprised combatant finishes its turn", async () => {
    const statuses = ["surprised"];
    for ( const cost of ["action", "reaction", "bonus"] ) expect(conditionUseIssues({ statuses, cost })).toEqual(["surprised"]);
    expect(cannotReact({ statuses, loseOne: true })).toBe(true);
    const actor = { statuses: new Set(statuses), toggleStatusEffect: vi.fn() };
    const combat = { combatants: new Map([["abc", { actor }]]) };
    const prior = { combatantId: "abc", round: 1, turn: 1 };
    await clearSurprise(combat, {}, prior);
    await clearSurprise(combat, prior, prior);
    expect(actor.toggleStatusEffect).not.toHaveBeenCalled();
    await clearSurprise(combat, prior, { combatantId: "def", round: 1, turn: 2 });
    expect(actor.toggleStatusEffect).toHaveBeenCalledWith("surprised", { active: false });
  });
  it("keeps shield AC and applies armor penalties", () => {
    const shield = { system: { proficiencyMultiplier: 0 } };
    const actor = { type: "character", system: { attributes: { ac: { equippedShield: shield } } } };
    expect(untrainedArmor(actor)).toBe(shield);
    expect(armorHampers(actor, "dex")).toBe(shield);
    expect(armorHampers(actor, "int")).toBeNull();
  });
  it("uses size for Heavy regardless of Strength", () => {
    const attack = { type: "attack", item: { type: "weapon", system: { properties: new Set(["hvy"]) } } };
    for ( const size of ["tiny", "sm", "med", "lg"] ) {
      expect(heavyTooWeak({ system: { traits: { size } } }, attack)).toBe(["tiny", "sm"].includes(size));
    }
  });
  it("requires an action for a healing potion even with a revised activation", () => {
    expect(costFor({ item: { type: "consumable", system: { type: { value: "potion" } } }, activation: { type: "bonus" } })).toBe("action");
  });
  it("keeps the SRD 2014 summon source and never offers heroic rerolls", () => {
    const uuid = "Compendium.dnd5e.monsters.Actor.1234567890123456";
    expect(preferredSummonUuid(uuid)).toBe(uuid);
    expect(hasHeroic({ type: "character", system: { attributes: { inspiration: true } } })).toBe(false);
  });
});

describe("Legacy shipping boundary", () => {
  it("omits revised-only content even when a secondary table refers to it", () => {
    for ( const key of [...REVISED_ONLY, "wild-resurgence", "uncanny-metabolism", "chain", "rope", "prayer-of-healing"] ) {
      expect(SHIPPED[key], key).toBeUndefined();
    }
    expect(SHIPPED["witch-bolt"].tether.range.value).toBe(30);
    expect(SHIPPED["witch-bolt"].usageLimits.ffuqn0xdclG9YAQt.cost).toBe("action");
    expect(SHIPPED["blight"].saveDisadvantageFor).toEqual(["plant"]);
    expect(SHIPPED["spirit-guardians"].triggers.some(t => t.on.includes("turnStart"))).toBe(true);
    expect(heroicMode()).toBe("off");
  });
  it("does not apply a legacy rule to an explicitly revised spell", () => {
    expect(contentOf({ type: "spell", system: { identifier: "shield", source: { rules: "2024" } } }).entry).toBeNull();
  });
  it("deduplicates concurrent Sleep callbacks and releases the lock on failure", async () => {
    const { resolveSleep } = await import("../module/scripts/runtime/spells/legacy-sleep.mjs");
    const message = { uuid: "ChatMessage.sleep", getFlag: () => false };
    const activity = { get item() { throw new Error("missing item"); } };
    const first = resolveSleep({}, activity, message);
    await expect(resolveSleep({}, activity, { ...message })).resolves.toEqual([]);
    await expect(first).rejects.toThrow("missing item");
    await expect(resolveSleep({}, activity, message)).rejects.toThrow("missing item");
  });
  it("does not distribute revised handbook update tools", () => {
    expect(MACROS.some(m => /phb3-|reparer-effets-phb|reparer-objets/.test(m.file))).toBe(false);
  });
});

it("shares one initiative across simultaneous summons and keeps separate casts independent", async () => {
  const members = new Map();
  const combat = { combatants: Object.assign(members, { find: f => [...members.values()].find(f) }),
    rollInitiative: vi.fn(async ([id]) => { await Promise.resolve(); members.get(id).initiative = id; }) };
  const add = (id, cast) => {
    const member = { id, token: { getFlag: () => cast }, update: data => Object.assign(member, data) };
    members.set(id, member);
    return rollSummonInitiative(combat, member, cast);
  };
  await Promise.all([add(8, "cast1"), add(9, "cast1"), add(10, "cast2")]);
  await add(11, "cast1");
  await add(12, null);
  expect([...members.values()].map(c => c.initiative)).toEqual([8, 8, 10, 8, 12]);
  expect(combat.rollInitiative).toHaveBeenCalledTimes(3);
});

it("links legacy zone placement to the recurring activity only when the sibling exists", async () => {
  const { legacyReplayOf } = await import("../module/scripts/adapter/areas/areas.mjs");
  const id = "dnd5eactivity000";
  const system = { identifier: "moonbeam", source: { rules: "2014" }, activities: new Map([[id, { type: "save" }]]) };
  const cast = { id: "place", item: { type: "spell", system } };
  expect(legacyReplayOf(cast)).toBe(id);
  expect(legacyReplayOf({ ...cast, id })).toBeNull();
  system.identifier = "web";
  expect(legacyReplayOf(cast)).toBeNull();
  system.activities.set("PRFBGysxlHdLt0l2", { type: "save" });
  expect(legacyReplayOf(cast)).toBe("PRFBGysxlHdLt0l2");
  system.source.rules = "2024";
  expect(legacyReplayOf(cast)).toBeNull();
});
