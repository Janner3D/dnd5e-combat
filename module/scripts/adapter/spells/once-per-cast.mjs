/**
 * #291 (§569): "once per cast" — which cast a damage roll belongs to, and which once-per-cast bonuses that cast already used.
 *
 * A cast is its first usage message (core/spells/once-per-cast.mjs, `castIdOf`). What it used is kept in memory on this client and as a flag
 * on that message (`castOnce.<key>`), so a roll made on another client (the GM rolling for a player) sees it too.
 */
import { maximizeDice } from "../../core/health/max-dice.mjs";
import { MODULE_ID } from "../../constants.mjs";
import { castIdOf } from "../../core/spells/once-per-cast.mjs";
import { contentOf } from "../content/content.mjs";
import { creatureTypeOf } from "../engine/facts.mjs";
import { isObjectToken } from "../movement/bodies.mjs";

/** cast id → keys already used, on this client. */
const used = new Map();

// Blight has one target. Use the captured cast before any live selection, which may
// have changed while the save was being rolled. Scenery has no creature stat block.
export function maximizeBlight(config, cast, described) {
  const item = config?.subject?.item;
  if ( item?.type !== "spell" || !config.rolls?.length ) return;
  const content = contentOf(item);
  if ( content.identifier !== "blight" || !content.entry ) return;
  const targets = game.messages.get(cast)?.system?.targets ?? described;
  const tokens = targets?.length ? Array.from(targets, t => t.token ? fromUuidSync(t.token, { strict: false }) : null)
    : Array.from(game.user.targets, t => t.document);
  const target = tokens[0];
  if ( tokens.length !== 1 || !target || isObjectToken(target) || creatureTypeOf(target.actor) !== "plant" ) return;
  for ( const roll of config.rolls ) roll.parts = (roll.parts ?? []).map(part => maximizeDice(part));
}

/**
 * The cast a usage message belongs to (its first usage message's id), or null. The later damage of an area (a tick, a burst, a pulse:
 * `areaTick.origin`, the usage that made it) belongs to the cast that made the area (Core#358, DAMAGE.md DAM-05).
 */
export function castOfUsage(usage) {
  if ( !usage?.id ) return null;
  const origin = usage.getFlag?.(MODULE_ID, "areaTick")?.origin;
  if ( origin && (origin !== usage.id) ) return castOfUsage(game.messages.get(origin)) ?? origin;
  return castIdOf({ id: usage.id, projectileOf: usage.getFlag?.(MODULE_ID, "projectileOf") ?? null,
    leapOf: usage.getFlag?.(MODULE_ID, "leap")?.of ?? null });
}

/**
 * The cast a damage roll belongs to, from its message configuration (`data.system.origin`: the usage message, as the card's Damage
 * button and the engine's rolls set it — adapter/engine/messages.mjs). Null when the roll has no usage behind it.
 * @param {object} [message]  The message configuration of `dnd5e.preRollDamageV2`.
 */
export function castOfDamageRoll(message) {
  const origin = foundry.utils.getProperty(message ?? {}, "data.system.origin");
  return origin ? castOfUsage(game.messages.get(origin)) : null;
}

/** Has this cast already used this once-per-cast bonus? */
export function spentInCast(castId, key) {
  if ( !castId || !key ) return false;
  if ( used.get(castId)?.has(key) ) return true;
  return game.messages.get(castId)?.getFlag(MODULE_ID, `castOnce.${key}`) === true;
}

/** This cast just used this once-per-cast bonus: noted here at once, then on its message when this client may write it. */
export function spendInCast(castId, key) {
  if ( !castId || !key ) return;
  if ( !used.has(castId) ) used.set(castId, new Set());
  used.get(castId).add(key);
  const message = game.messages.get(castId);
  if ( message?.isOwner && (message.getFlag(MODULE_ID, `castOnce.${key}`) !== true) ) {
    message.setFlag(MODULE_ID, `castOnce.${key}`, true).catch(err => console.warn(`${MODULE_ID} | ${key}: cast not marked`, err));
  }
}

/**
 * The once-per-cast key of a dnd5e rule bonus (a `dnd5e.bonus` change, dnd5e 6.1): its effect's item declares `oncePerCastRules`
 * (Elemental Affinity: Fire, Player's Handbook 3.0.0) — the key is that item's identifier. Null for any other rule.
 * @param {{effect?: ActiveEffect}} rule
 */
export function onceRuleKey(rule) {
  const item = rule?.effect?.parent;
  if ( !(item instanceof Item) ) return null;
  const { identifier, entry } = contentOf(item);
  return (entry?.oncePerCastRules === true) ? (identifier ?? item.id) : null;
}
