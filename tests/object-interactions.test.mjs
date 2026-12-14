import { beforeAll, beforeEach, it, expect, vi } from "vitest";
import { freshBudget } from "../module/scripts/core/turn/turn.mjs";

let api, runtime, token, actor, combat, budget, flags;
const gm = { isGM: true, isSelf: true, id: "gm" }, owner = { id: "owner" };
const modules = new Map();
const query = (op, user=owner) => CONFIG.queries["dnd5e-combat.objectInteraction"](
  { op, uuid: token.uuid, turn: "combat:1:active:actor:interaction" }, { user });

beforeAll(async () => {
  globalThis.Hooks = { on() {}, once() {}, callAll() {}, call: () => true };
  globalThis.game = { user: gm, users: { activeGM: gm, get: id => id === owner.id ? owner : gm },
    modules, settings: { register() {}, get: () => undefined }, i18n: { localize: k => k, format: k => k, lang: "en" } };
  globalThis.foundry = { utils: { throttle: fn => fn, debounce: fn => fn, isNewerVersion: () => false } };
  globalThis.CONFIG = { DND5E: { movementUnits: { ft: { conversion: 1 } } }, specialStatusEffects: {}, queries: {} };
  globalThis.CONST = { WALL_DOOR_STATES: { CLOSED: 0, OPEN: 1 } };
  globalThis.canvas = {};
  globalThis.ui = { notifications: { warn: vi.fn() } };
  globalThis.fromUuidSync = uuid => uuid === token?.uuid ? token : null;
  await import("../module/scripts/adapter/monsters/running-water.mjs");
  runtime = await import("../module/scripts/runtime/turn/object-interactions.mjs");
  runtime.registerObjectInteractions();
  api = runtime.objectInteractions;
}, 60000);

beforeEach(() => {
  modules.clear();
  game.user = gm;
  game.users.activeGM = gm;
  flags = new Map();
  budget = { ...freshBudget(), readied: { name: "Hold" }, extraData: true };
  actor = { id: "actor", uuid: "Actor.actor", type: "character", isOwner: true, effects: [], appliedEffects: [],
    items: [], system: {}, statuses: new Set(), testUserPermission: user => user === owner || user === gm };
  token = { documentName: "Token", id: "t", actor, uuid: "Scene.s.Token.t", parent: { id: "s", grid: { size: 100, distance: 5, units: "ft" } },
    _source: { x: 0, y: 0, width: 1, height: 1 } };
  const cb = { id: "active", actor, token, getFlag: () => budget, setFlag: async (scope, key, value) => { budget = value; } };
  combat = { id: "combat", started: true, round: 1, turn: 0, combatant: cb, combatants: [cb], flags: {},
    getFlag: (scope, key) => flags.get(key), setFlag: async (scope, key, value) => { flags.set(key, value); } };
  game.combat = combat;
});

it("shares one free interaction, preserves unrelated data and serializes simultaneous requests", async () => {
  expect(await api.preview(token.uuid)).toEqual({ ok: true, cost: "interaction" });
  const moves = await Promise.all([query("spend"), query("spend")]);
  expect(moves.map(x => x.cost)).toEqual(["interaction", "action"]);
  expect(budget).toMatchObject({ action: 0, bonus: 1, reaction: 1, readied: { name: "Hold" }, extraData: true });
  expect(await api.spend(token)).toEqual({ ok: false, issue: "noAction" });
  expect((await api.reset(token)).cost).toBe("interaction");
  expect(budget.action).toBe(0);
});

it("requires the active GM and token ownership, and rejects out-of-turn use", async () => {
  expect(await query("reset")).toBeNull();
  expect(await query("spend", { id: "other" })).toBeNull();
  expect(await query("force")).toBeNull();
  game.users.activeGM = { isSelf: false };
  expect(await query("spend")).toBeNull();
  expect(api.cost(token).issue).toBe("notYourTurn");
  game.users.activeGM = gm;
  combat.combatant = { id: "other", token: { uuid: "other" } };
  expect((await api.spend(token)).issue).toBe("notYourTurn");
  expect(flags.size).toBe(0);
  game.combat = null;
  expect(await api.spend(token)).toEqual({ ok: true, cost: null });
});

it("inherits the prior Loot payment, allows a GM correction and resets only on real turns", async () => {
  combat.flags["darsh-loot"] = { objectEconomy: { t: { turn: "combat:1:active:actor:interaction", used: true } } };
  expect(api.cost(token).spend).toBe("action");
  await api.reset(token);
  expect(api.cost(token).spend).toBe("interaction");
  await api.spend(token);
  game.combat = { ...combat, turn: 2 };
  expect(api.cost(token).spend).toBe("action");
  flags.set("turnInARow", { round: 1, turn: 2, n: 1 });
  expect(api.cost(token).spend).toBe("interaction");
  await api.spend(token);
  game.combat.round++;
  expect(api.cost(token).spend).toBe("interaction");
});

it("supports one locked payment per transfer and refuses stale turn quotes", async () => {
  const quote = api.cost(token);
  let saved;
  await api.withLock(token, async pay => {
    saved = pay;
    expect((await pay(token, { simple: false })).cost).toBe("action");
    expect((await pay(token)).ok).toBe(false);
  });
  expect((await saved(token)).ok).toBe(false);
  expect(api.cost(token).spend).toBe("interaction");
  combat.round++;
  expect((await api.pay(token, { turn: quote.turn })).ok).toBe(false);
});

it("uses Fast Hands only from a legacy feat and only if the action is unavailable", async () => {
  actor.items.push({ type: "feat", system: { identifier: "fast-hands", source: { rules: "2024" } } });
  expect((await api.pay(token, { simple: false })).cost).toBe("action");
  expect(api.cost(token, { simple: false }).issue).toBe("noAction");
  actor.items[0].system.source.rules = "2014";
  expect((await api.pay(token, { simple: false })).cost).toBe("bonus");
  expect(budget.bonus).toBe(0);
});

it("never charges an unchanged door or a door already handled by old Loot", async () => {
  const wall = { ds: 0 };
  await runtime.interactDoor(token, wall, async () => false);
  expect(flags.size).toBe(0);
  modules.set("darsh-loot", { active: true, version: "0.28.0" });
  await runtime.interactDoor(token, wall, async () => { wall.ds = 1; return true; });
  expect(flags.size).toBe(0);
  modules.clear();
  await runtime.interactDoor(token, wall, async () => { wall.ds = 0; return true; });
  expect(api.cost(token).spend).toBe("action");
  expect(budget.action).toBe(1);
});

it("observes one numbered switch, ignoring equipment edits, automatic summons and setup", async () => {
  modules.set("darsh-dnd-ui", { active: true });
  const weapons = { active: 0, sets: [["Item.one", null], ["Item.two", null]] };
  actor.getFlag = () => ({ weapons });
  const diff = w => ({ flags: { "darsh-dnd-ui": { layout: { weapons: w } } } });
  for ( const change of [{ active: 0 }, { active: 1, sets: [] }, { active: 1, wield: "spell" }, { equipped: true }] ) {
    const options = {};
    runtime.markSet(actor, diff(change), options);
    expect(options).toEqual({});
  }
  const options = {};
  const changes = diff({ active: 1, sets: weapons.sets, wield: null });
  runtime.markSet(actor, changes, options);
  weapons.active = 1;
  await runtime.afterSet(actor, changes, options, owner.id);
  expect(api.cost(token).spend).toBe("action");
});

it("validates a nearby owned manual door click on the GM and ignores automatic door updates", async () => {
  const wall = { uuid: "Wall.a", documentName: "Wall", parent: token.parent, door: 1, ds: 0,
    c: [100, 0, 100, 100], object: { doorControl: { getBounds: () => ({ contains: () => true }) } } };
  const changes = { ds: 1 };
  const options = {};
  const pointer = { time: Date.now(), x: 0, y: 0 };
  game.user = owner;
  canvas.tokens = { controlled: [{ document: token }] };
  runtime.markDoor(wall, changes, options, null);
  expect(options).toEqual({});
  runtime.markDoor(wall, changes, options, pointer);
  game.user = gm;
  wall.ds = 1;
  await runtime.afterDoor(wall, changes, {}, owner.id);
  await runtime.afterDoor({ ...wall, c: [500, 0, 500, 100] }, changes, options, owner.id);
  expect(flags.size).toBe(0);
  await runtime.afterDoor(wall, changes, options, owner.id);
  expect(api.cost(token).spend).toBe("action");
});
