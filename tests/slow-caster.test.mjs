/**
 * Slow hindered its own caster (Discord, 2026-12): dnd5e gives the caster's concentration effect the spell as origin
 * (active-effect.mjs `createConcentrationEffectData`: `origin: item.uuid`), and the bearer restrictions read every effect of the actor
 * through `originItemOf` — so the concentrating caster rolled the d100 of `spellFailure` on his own somatic spells, lost his
 * Reactions (`noReactions`), was held to an action or a Bonus Action (`actionOrBonus`) and to one attack (`singleAttack`).
 * `borneItemOf` skips that effect when the spell has an effect of its own (same rule as §616 for the `*.hasEffect` facts).
 * Shipped content (`slow`), synthetic actors.
 */
import { describe, it, expect, beforeAll } from "vitest";

let borneItemOf, reactionsBlocked, actionOrBonusOnly, attacksPerAction, failureAgainst;
const docs = new Map();

beforeAll(async () => {
  globalThis.Hooks ??= { on() {}, once() {}, callAll() {}, call: () => true };
  globalThis.game ??= { user: { isGM: true }, users: {}, modules: { get: () => null }, settings: { register() {}, get: () => undefined },
    i18n: { localize: k => k, format: k => k, lang: "en" }, messages: { get: () => null } };
  globalThis.foundry ??= { utils: { throttle: fn => fn, debounce: fn => fn, isNewerVersion: () => false } };
  globalThis.CONFIG ??= { DND5E: { movementUnits: { ft: { conversion: 1 } } }, specialStatusEffects: {}, queries: {} };
  globalThis.canvas = null;
  globalThis.fromUuidSync = uuid => docs.get(uuid) ?? null;
  await import("../module/scripts/adapter/monsters/running-water.mjs");   // same load order as concentration-bearer.test.mjs
  ({ borneItemOf } = await import("../module/scripts/adapter/engine/facts.mjs"));
  ({ reactionsBlocked, actionOrBonusOnly } = await import("../module/scripts/adapter/engine/reactions.mjs"));
  ({ attacksPerAction } = await import("../module/scripts/adapter/turn/turn.mjs"));
  ({ failureAgainst } = await import("../module/scripts/runtime/engine/gates.mjs"));
});

let n = 0;
function actor(name, type="npc") {
  return { id: name, uuid: `Actor.${name}`, name, type, appliedEffects: [], effects: [], items: [], system: {} };
}
/** A spell owned by `owner`, with `own` embedded effects (Slow has its own: « Slowed »). */
function spell(owner, identifier, own=1, properties=[]) {
  const item = { documentName: "Item", id: `it${++n}`, uuid: `${owner.uuid}.Item.it${n}`, type: "spell", name: identifier, actor: owner,
    system: { identifier, properties: new Set(properties) }, flags: {},
    effects: new Map(Array.from({ length: own }, (_, i) => [`ef${i}`, { id: `ef${i}` }])) };
  docs.set(item.uuid, item);
  owner.items.push(item);
  return item;
}
/** `bearer` gets an effect of `item`: the spell's own effect, or the caster's concentration effect (dnd5e's shape). */
function bear(bearer, item, { concentration=false }={}) {
  const effect = concentration
    ? { id: `c${++n}`, name: `Concentrating: ${item.name}`, origin: item.uuid, statuses: new Set(["concentrating"]), system: { type: "concentrating" },
      disabled: false, isSuppressed: false, _stats: {}, getFlag: () => undefined }
    : { id: `e${++n}`, name: item.name, origin: item.uuid, statuses: new Set(), system: { origin: { item: item.uuid } },
      disabled: false, isSuppressed: false, _stats: {}, getFlag: () => undefined };
  bearer.appliedEffects.push(effect);
  bearer.effects.push(effect);
  return effect;
}
/** A somatic spell cast by `caster` (the activity `failureAgainst` reads). */
const somaticCast = caster => ({ item: spell(caster, "fire-bolt", 0, ["vocal", "somatic"]) });

describe("Slow: the concentrating caster is not slowed", () => {
  it("the caster: no d100 on his somatic spells, Reactions kept, no action-or-Bonus limit, attacks unchanged", () => {
    const caster = actor("caster", "character"); const foe = actor("foe");
    caster.items.push({ type: "feat", name: "Extra Attack", system: { identifier: "extra-attack" }, flags: {} });
    const slow = spell(caster, "slow");
    const conc = bear(caster, slow, { concentration: true });
    bear(foe, slow);
    expect(borneItemOf(conc)).toBe(null);
    expect(failureAgainst(somaticCast(caster), caster)).toBe(null);
    expect(reactionsBlocked(caster)).toBe(false);
    expect(actionOrBonusOnly(caster)).toBe(false);
    expect(attacksPerAction(caster)).toBe(2);
  });

  it("a slowed creature keeps every penalty", () => {
    const caster = actor("caster"); const foe = actor("foe", "character");
    foe.items.push({ type: "feat", name: "Extra Attack", system: { identifier: "extra-attack" }, flags: {} });
    const slow = spell(caster, "slow");
    bear(caster, slow, { concentration: true });
    const slowed = bear(foe, slow);
    expect(borneItemOf(slowed)).toBe(slow);
    expect(failureAgainst({ ...somaticCast(foe), activation: { type: "action" } }, foe)).toMatchObject({ slow: true, chance: null });
    expect(failureAgainst({ ...somaticCast(foe), activation: { type: "bonus" } }, foe)).toBe(null);
    expect(failureAgainst({ item: spell(foe, "verbal-only", 0, ["vocal"]) }, foe)).toBe(null);
    expect(reactionsBlocked(foe)).toBe(true);
    expect(actionOrBonusOnly(foe)).toBe(true);
    expect(attacksPerAction(foe)).toBe(1);
  });

  it("a caster who slows himself (a copy of the spell's effect) is slowed", () => {
    const caster = actor("caster");
    const slow = spell(caster, "slow");
    bear(caster, slow, { concentration: true });
    bear(caster, slow);
    expect(failureAgainst(somaticCast(caster), caster)).toBe(null);
    expect(reactionsBlocked(caster)).toBe(true);
  });

  it("a spell with no effect of its own: its concentration effect still carries its rules (as §616)", () => {
    const caster = actor("caster");
    const veil = spell(caster, "slow", 0);
    const conc = bear(caster, veil, { concentration: true });
    expect(borneItemOf(conc)).toBe(veil);
  });
});

it("2014 Counterspell spends an interrupted spell's selected slot but leaves free casts alone", async () => {
  const { counteredSlot, payCounteredSlot, counterOf } = await import("../module/scripts/adapter/spells/counter.mjs");
  const owner = actor("mage");
  owner.system.spells = { spell3: { max: 2, value: 2 }, pact: { max: 1, level: 4, value: 1 } };
  const item = spell(owner, "counterspell");
  item.system.level = 3;
  expect(counterOf(item)).toEqual({ level: 3 });
  const activity = { actor: owner, item, requiresSpellSlot: true };
  const writes = [];
  owner.update = data => writes.push(data);
  expect(counteredSlot(activity)).toBe("spell3");
  await payCounteredSlot(activity, { spell: { slot: "pact" } });
  await payCounteredSlot(activity, { consume: { spellSlot: false } });
  await payCounteredSlot(activity, { consume: false });
  item.system.method = "innate";
  await payCounteredSlot(activity);
  expect(writes).toEqual([{ "system.spells.pact.value": 0 }]);
});

it("guards an in-flight spell reaction or bonus cast, but allows the original action caster to counter", async () => {
  const { withPendingSpell, spellReactionPending } = await import("../module/scripts/adapter/spells/counter.mjs");
  const a = actor("origin"), b = actor("counter");
  await withPendingSpell(a, false, () => withPendingSpell(b, true, () => {
    expect(spellReactionPending(a)).toBe(false);
    expect(spellReactionPending(b)).toBe(true);
  }));
  expect(spellReactionPending(b)).toBe(false);
  await expect(withPendingSpell(a, true, async () => {
    expect(spellReactionPending(a)).toBe(true);
    throw Error("interrupted");
  })).rejects.toThrow("interrupted");
  expect(spellReactionPending(a)).toBe(false);
});
