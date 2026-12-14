/**
 * §66 : contresort à la manière de 2014 — ce qui touche à dnd5e : le niveau auquel un sort va être lancé (lu sur sa configuration
 * d'utilisation, avant le lancement), et le test de celui qui contre. La règle elle-même est pure (core/spells/counter.mjs).
 *
 * Vérifié dans dnd5e 6.0 : à `dnd5e.preUseActivity`, `usageConfig` est déjà préparé (activity/mixin.mjs:232 puis :257) —
 * `spell.slot` (clé d'emplacement, par défaut celle du niveau du sort ou du sort lié) et `scaling` ; un sort lancé par une
 * activité « cast » (`flags.dnd5e.cachedFor`) prend le niveau de cette activité (`spell.level`, data/item/spell.mjs:285 et
 * :312, `scalingIncrease`). Le niveau choisi ensuite dans la fenêtre d'utilisation n'est pas connu de la porte (elle passe avant).
 */

import { castLevelOf, counterPlan, counterSucceeds } from "../../core/spells/counter.mjs";
import { slotsFor, spendSlot } from "../turn/ready.mjs";
import { castFactsOf } from "./components.mjs";
import { spellLevelOf } from "../items/scrolls.mjs";
import { contentOf } from "../content/content.mjs";
import { castingAbilityOf, castingCheck } from "./dispel.mjs";

/** Le niveau de lancement d'un sort, d'après sa configuration d'utilisation (`dnd5e.preUseActivity`). */
export function castLevelFor(activity, usageConfig={}) {
  const item = activity?.item;
  const slot = usageConfig?.spell?.slot;
  const spells = item?.actor?.system?.spells ?? {};
  const slotLevel = slot ? (spells[slot]?.level ?? Number(String(slot).replace(/\D/g, ""))) : null;
  return castLevelOf({
    level: spellLevelOf(item) || item?.system?.level || 0,
    scaling: Number(usageConfig?.scaling) || 0,
    slotLevel,
    linkedLevel: item?.system?.linkedActivity?.spell?.level ?? null
  });
}

/**
 * Le contresort que l'item déclare (`counter`), ou null.
 * @returns {{level: number}|null}
 */
export function counterOf(item) {
  const counter = contentOf(item)?.entry?.counter;
  if ( !counter ) return null;
  return { level: Number.isInteger(counter.level) ? counter.level : (Number(item?.system?.level) || 0) };
}

/**
 * Chez celui qui contre (ses dés) : le sort lancé au niveau `castLevel` échoue-t-il ? Test de la caractéristique d'incantation de
 * l'item (ou de l'acteur) contre DD 10 + niveau, au-delà du niveau du contresort.
 * @returns {Promise<{castLevel, level, auto, dc, total, ability, dissipated}|null>}
 */
export async function resolveCounter(actor, item, castLevel, usedLevel=null) {
  const counter = counterOf(item);
  if ( !counter ) return null;
  const plan = counterPlan(castLevel, usedLevel ?? counter.level);
  const ability = castingAbilityOf(item, actor);
  const total = plan.auto ? null : await castingCheck(actor, ability, plan.dc);
  return { ...plan, ability, total, dissipated: counterSucceeds(plan, total) };
}

/** The spell is interrupted before dnd5e consumes resources. Never charge slotless, item or repeat uses. */
export function counteredSlot(activity, config={}) {
  const item = activity?.item;
  if ( item?.type !== "spell" || !castFactsOf(activity, config).slot || item.system.linkedActivity ||
    item.getFlag?.("dnd5e", "cachedFor") || ["innate", "atwill", "ritual"].includes(item.system.method) ) return null;
  const level = Number(item.system.level);
  if ( !(level > 0) ) return null;
  const slots = slotsFor(activity.actor ?? item.actor, level);
  return slots.find(s => s.key === config?.spell?.slot)?.key ?? (config?.spell?.slot ? null : slots[0]?.key ?? null);
}

export async function payCounteredSlot(activity, config) {
  const key = counteredSlot(activity, config);
  if ( key ) await spendSlot(activity.actor ?? activity.item.actor, key);
}

// While a reaction is being countered, its usage message has not yet debited the reaction.
// Likewise a bonus action caster cannot counter the Counterspell during that casting.
// Guard the answering client, including a return query from another player's client.
const pending = new Set();
export function spellReactionPending(actor) {
  return pending.has(actor?.uuid);
}
export async function withPendingSpell(actor, blockReaction, proceed) {
  const id = actor?.uuid;
  if ( !id || !blockReaction || pending.has(id) ) return proceed();
  pending.add(id);
  try { return await proceed(); }
  finally { pending.delete(id); }
}
