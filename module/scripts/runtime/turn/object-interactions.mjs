/**
 * 2014 object interactions. The GM owns the combat flag. Only the first simple gesture
 * is free; subsequent uses consume the normal action budget, or Fast Hands if available.
 */
import { MODULE_ID } from "../../constants.mjs";
import { readBudget, writeBudget, turnKeyOf, committedPosition } from "../../adapter/turn/turn.mjs";
import { checkUse, spendUse } from "../../core/turn/turn.mjs";
import { identifierOf } from "../../adapter/content/content.mjs";
import { lengthIn } from "../../adapter/movement/units.mjs";
import { enqueue } from "../queue.mjs";
import { isExecutor, loc, viaActiveGM } from "../shared.mjs";
import { route } from "../router.mjs";

const QUERY = `${MODULE_ID}.objectInteraction`;
const BAR = "darsh-dnd-ui";
const MARK = "dasCoreInteraction";
const current = () => game.combat?.started ? game.combat.combatant?.token : null;
const documentOf = value => typeof value === "string" ? fromUuidSync(value, { strict: false }) : value?.document ?? value;
const keyOf = token => `objectInteractions.${token.id}`;
const denied = issue => ({ ok: false, issue });
const currentGM = () => isExecutor() && game.user?.isGM === true;

// Loot 0.28 has its own observers. An upgrade of Core alone must never bill the same user twice.
function olderLoot() {
  const loot = game.modules.get("darsh-loot");
  return !!loot?.active && /^0\.28(?:\.|$)/.test(loot.version ?? "");
}

function turnOf(token) {
  const c = game.combat;
  if ( !c?.started || !token?.actor ) return null;
  // Keep Core's extra-turn suffix. Loot 0.28 receipts use a stable combatant ID
  // instead of the initiative index so a reorder does not refund the interaction.
  const [combat, round, position] = turnKeyOf(c).split(".");
  const slot = c.combatant?.id ? position.replace(/^\d+/, c.combatant.id) : position;
  return [combat, round, slot, token.actor.id, "interaction"].join(":");
}

function valid(token) {
  return token?.documentName === "Token" && !!token.actor && !!token.uuid;
}

function involved(token) {
  return game.combat?.started && (current()?.uuid === token.uuid || game.combat.combatants?.some(c =>
    c.token?.uuid === token.uuid || (c.tokenId === token.id && (c.sceneId ?? game.combat.scene?.id) === token.parent?.id)));
}

/** Active GM only. Quote an interaction without reserving it. Use simple:false for actions that never qualify for a free interaction. */
export function interactionCost(value, { simple=true }={}) {
  const token = documentOf(value);
  if ( !currentGM() || !valid(token) || olderLoot() ) return { issue: "notYourTurn" };
  if ( !involved(token) ) return {};
  if ( current()?.uuid !== token.uuid ) return { issue: "notYourTurn" };
  const turn = turnOf(token);
  const record = game.combat.getFlag(MODULE_ID, keyOf(token));
  // Carry forward the free gesture when Loot 0.28 was upgraded mid-turn. Never write another module's flags.
  const old = game.combat.flags?.["darsh-loot"]?.objectEconomy?.[token.id];
  const used = record?.turn === turn ? !!record.used : old?.turn === turn && !!old.used;
  if ( simple && !used ) return { turn, spend: "interaction" };
  const budget = readBudget(game.combat.combatant);
  const issues = checkUse(budget, { cost: "action", utilize: true }, { isOwnTurn: true });
  if ( !issues.length ) return { turn, spend: "action" };
  if ( issues[0] === "noAction" && budget.bonus > 0 && token.actor.items?.some(item =>
    item.type === "feat" && identifierOf(item).id === "fast-hands" && String(item.system?.source?.rules) !== "2024") ) {
    return { turn, spend: "bonus" };
  }
  return { issue: issues[0] };
}

async function apply(token, { simple=true, turn=turnOf(token) }={}) {
  if ( turn !== turnOf(token) ) return denied("notYourTurn");
  const cost = interactionCost(token, { simple });
  if ( cost.issue ) return denied(cost.issue);
  if ( cost.spend === "interaction" ) {
    await game.combat.setFlag(MODULE_ID, keyOf(token), { turn, used: true });
  } else if ( cost.spend ) {
    const cb = game.combat.combatant;
    await writeBudget(cb, spendUse(readBudget(cb), { cost: cost.spend, utilize: true }, { isOwnTurn: true, attacksPerAction: 1 }));
  }
  return { ok: true, cost: cost.spend ?? null };
}

/** Active GM only. Serialize a transfer and its payment. In the callback use await pay(token, options) once, never queue another spend on this actor. */
export function withInteractionLock(value, callback) {
  const token = documentOf(value);
  if ( !currentGM() || !valid(token) || olderLoot() ) throw new Error(loc("Souci.notYourTurn"));
  const turn = turnOf(token);
  return enqueue(`object-interaction:${token.actor.uuid}`, async () => {
    if ( !currentGM() || turnOf(token) !== turn ) throw new Error(loc("Souci.notYourTurn"));
    let live = true;
    const pay = async (target, options={}) => {
      if ( !live || documentOf(target)?.uuid !== token.uuid || turn !== turnOf(token) ) return denied("notYourTurn");
      live = false;
      return apply(token, options);
    };
    try { return await callback(pay); }
    finally { live = false; }
  });
}

/** Active GM only. Recheck and pay for a simple interaction or Use an Object, optionally bound to the turn returned by cost. */
export async function payInteraction(token, options={}) {
  return withInteractionLock(token, pay => pay(token, options));
}

async function handle({ uuid, op, turn }, { user }) {
  if ( !currentGM() || olderLoot() || !user || typeof uuid !== "string" || !["preview", "spend", "reset"].includes(op) ) return null;
  const token = documentOf(uuid);
  if ( !valid(token) || (!user.isGM && (op === "reset" || !token.actor.testUserPermission(user, "OWNER"))) ) return null;
  if ( turn !== turnOf(token) ) return denied("notYourTurn");
  return withInteractionLock(token, async pay => {
    if ( op === "spend" ) return pay(token, { turn });
    if ( op === "reset" && current()?.uuid === token.uuid ) {
      await game.combat.setFlag(MODULE_ID, keyOf(token), { turn, used: false });
      return { ok: true, cost: "interaction" };
    }
    const cost = interactionCost(token);
    return cost.issue ? denied(cost.issue) : { ok: true, cost: cost.spend ?? null };
  });
}

function request(value, op) {
  const token = documentOf(value);
  if ( !valid(token) || olderLoot() ) return Promise.resolve(null);
  return viaActiveGM(QUERY, p => handle(p, { user: game.user }), { uuid: token.uuid, op, turn: turnOf(token) },
    { label: "object interaction", noGm: "Serrure.SansMJ" });
}

export const objectInteractions = Object.freeze({
  /** Ask the GM for a token's next cost. Returns {ok, cost} or {ok:false, issue}, null on refusal or timeout. */
  preview: token => request(token, "preview"),
  /** Spend one simple gesture through the GM. Accepts an owned token, token document or UUID. Never retry unknown outcomes automatically. */
  spend: token => request(token, "spend"),
  /** GM correction. Restore only this turn's free interaction, preserving actions and all other turn data. */
  reset: token => request(token, "reset"),
  cost: interactionCost, pay: payInteraction, withLock: withInteractionLock
});

function observed(token) {
  if ( olderLoot() || !currentGM() || !token?.actor || current()?.uuid !== token.uuid ) return;
  return payInteraction(token).then(result => {
    if ( result.issue ) ui.notifications.warn(`${token.name} — ${loc("Souci." + result.issue)}`);
  });
}

const managed = new WeakSet();

/** Preserve native door clicks while charging only a successful, deliberate change.
 * Movement pathfinding calls the ordinary adapter directly and is never billed here. */
export async function interactDoor(token, wall, change) {
  const doc = wall.document ?? wall;
  if ( olderLoot() || !involved(token) ) return change();
  const quote = await objectInteractions.preview(token);
  if ( !quote?.ok ) {
    if ( quote?.issue ) ui.notifications.warn(loc("Souci." + quote.issue));
    return false;
  }
  const turn = turnOf(token);
  const before = doc.ds;
  managed.add(doc);
  try {
    const result = await change();
    if ( result && doc.ds !== before && turn === turnOf(token) ) {
      const paid = await objectInteractions.spend(token);
      if ( paid?.issue ) ui.notifications.warn(loc("Souci." + paid.issue));
    }
    return result;
  } finally { managed.delete(doc); }
}

function nearDoor(token, wall) {
  const grid = token.parent?.grid;
  if ( !grid || token.parent !== wall.parent || !wall.c ) return false;
  const [x, y, bx, by] = wall.c;
  const dx = bx - x, dy = by - y;
  const pos = committedPosition(token);
  const cx = pos.x + pos.width * grid.size / 2 - x;
  const cy = pos.y + pos.height * grid.size / 2 - y;
  const t = Math.max(0, Math.min(1, (cx*dx + cy*dy) / (dx*dx + dy*dy || 1)));
  const gap = Math.hypot(cx - dx*t, cy - dy*t) / grid.size - Math.min(pos.width, pos.height) / 2;
  return gap * grid.distance <= lengthIn(5, "ft", grid.units ?? "ft") + 1e-6;
}
function attributed(options, userId) {
  const marker = options?.[MARK];
  if ( !currentGM() || olderLoot() || !marker ) return null;
  const token = current();
  const user = game.users.get(userId);
  if ( !token?.actor || !user || token.uuid !== marker.token || marker.turn !== turnOf(token) ) return null;
  return token.actor.testUserPermission(user, "OWNER") ? token : null;
}

// The published UI writes layout.weapons.active when switching numbered sets. Only a real
// switch of an existing, unchanged layout counts. Ignore item updates, seed/import, temporary
// spell weapons and restoration. Actor writes can be coalesced by Combat UI's save debounce.
function switchedTo(changes) {
  const weapons = changes?.flags?.[BAR]?.layout?.weapons;
  return weapons && !weapons.wield ? weapons.active : null;
}

export function markSet(actor, changes, options) {
  const token = current();
  if ( !token || token.actor?.uuid !== actor.uuid || !actor.isOwner || !game.modules.get(BAR)?.active ) return;
  const index = switchedTo(changes);
  if ( !Number.isInteger(index) ) return;
  const before = actor.getFlag(BAR, "layout")?.weapons;
  if ( !before || before.wield || before.active === index || !before.sets?.[index] ) return;
  const sets = changes.flags[BAR].layout.weapons.sets;
  if ( sets !== undefined && JSON.stringify(sets) !== JSON.stringify(before.sets) ) return;
  const held = before.sets[before.active] ?? [];
  const next = before.sets[index];
  if ( ![...held, ...next].some(ref => ref && held.includes(ref) !== next.includes(ref)) ) return;
  options[MARK] = { token: token.uuid, turn: turnOf(token), index };
}

export function afterSet(actor, changes, options, userId) {
  const token = attributed(options, userId);
  if ( token && token.actor.uuid === actor.uuid && Number.isInteger(options[MARK].index)
    && switchedTo(changes) === options[MARK].index && actor.getFlag(BAR, "layout")?.weapons?.active === options[MARK].index ) {
    return observed(token);
  }
}

// The GM cannot see another user's selected tokens. An actual primary press on a drawn
// door control is correlated on the originating client. Plain wall updates carry no marker.
let press = null;
function rememberPress(event) {
  press = null;
  if ( !event.isTrusted || event.button !== 0 || !current() || game.user.isGM ) return;
  const view = globalThis.canvas?.app?.canvas ?? globalThis.canvas?.app?.view;
  if ( !view || event.target !== view ) return;
  const rect = view.getBoundingClientRect();
  const screen = canvas.app.screen;
  press = { time: Date.now(), x: (event.clientX - rect.left) * (screen?.width ?? rect.width) / rect.width,
    y: (event.clientY - rect.top) * (screen?.height ?? rect.height) / rect.height };
}

export function markDoor(wall, changes, options, pointer=press) {
  if ( managed.has(wall) || !pointer || Date.now() - pointer.time > 750 || game.user.isGM || !(wall.door > 0) ) return;
  const { OPEN, CLOSED } = CONST.WALL_DOOR_STATES;
  if ( !((wall.ds === CLOSED && changes.ds === OPEN) || (wall.ds === OPEN && changes.ds === CLOSED)) ) return;
  const selected = canvas.tokens.controlled;
  const token = selected.length === 1 ? selected[0].document : null;
  if ( !token?.actor?.isOwner || current()?.uuid !== token.uuid || token.parent !== wall.parent ) return;
  const bounds = wall.object?.doorControl?.getBounds?.();
  const inside = bounds?.contains?.(pointer.x, pointer.y) ?? (bounds && pointer.x >= bounds.x && pointer.x <= bounds.x + bounds.width
    && pointer.y >= bounds.y && pointer.y <= bounds.y + bounds.height);
  if ( !inside ) return;
  press = null;
  options[MARK] = { token: token.uuid, turn: turnOf(token), wall: wall.uuid };
}

export function afterDoor(wall, changes, options, userId) {
  const token = attributed(options, userId);
  if ( !token || game.users.get(userId).isGM || !(wall.door > 0) || options[MARK].wall !== wall.uuid
    || ![CONST.WALL_DOOR_STATES.OPEN, CONST.WALL_DOOR_STATES.CLOSED].includes(changes.ds) || changes.ds !== wall.ds ) return;
  if ( nearDoor(token, wall) ) return observed(token);
}

export function registerObjectInteractions() {
  CONFIG.queries[QUERY] = handle;
  route("ready", () => {
    if ( olderLoot() ) {
      if ( game.user.isGM ) ui.notifications.warn(loc("ObjectInteractions.UpgradeLoot"));
      return;
    }
    globalThis.document?.addEventListener?.("pointerdown", rememberPress, true);
  }, { label: "object interaction compatibility" });
  route("preUpdateActor", markSet, { label: "mark numbered set switch" });
  route("updateActor", afterSet, { executor: true, label: "record numbered set switch" });
  route("preUpdateWall", (wall, changes, options) => markDoor(wall, changes, options), { label: "mark manual door" });
  route("updateWall", afterDoor, { executor: true, label: "record manual door" });
}
