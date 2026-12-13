/** 2014 metamagic choices carried on the next spell. */
import { canTwin, twinCost } from "../../core/characters/legacy.mjs";
import { targetCount, projectilesOf } from "../spells/projectiles.mjs";
import { MODULE_ID } from "../../constants.mjs";
import { contentOf, rangeUnitsOf } from "../content/content.mjs";
import { carriesEffectFrom } from "../engine/facts.mjs";

/** Le genre de Métamagie de cette activité (contenu `metamagic: { activity, kind }`), ou null. */
export function metamagicKindOf(activity) {
  const rule = activity?.item ? contentOf(activity.item).entry?.metamagic : null;
  if ( (rule?.kind === "twinned") && (activity.item.system?.activities?.size === 1) ) return rule.kind;
  return (rule && (rule.activity === activity.id)) ? rule.kind : null;
}

/** Les options retenues pour le prochain sort de l'acteur (au plus une minute). */
export function pendingMetamagic(actor) {
  const flag = actor?.getFlag?.(MODULE_ID, "metamagic");
  if ( !flag?.kinds?.length ) return [];
  const now = game.time?.worldTime ?? 0;
  return (Number.isFinite(flag.at) && ((now - flag.at) > 60)) ? [] : flag.kinds;
}

export async function addMetamagic(actor, kind) {
  const kinds = [...new Set([...pendingMetamagic(actor), kind])];
  await actor.setFlag(MODULE_ID, "metamagic", { kinds, at: game.time?.worldTime ?? 0 });
  return kinds;
}

export async function clearMetamagic(actor) {
  if ( actor?.getFlag?.(MODULE_ID, "metamagic") ) await actor.unsetFlag(MODULE_ID, "metamagic");
}

/**
 * Les `metamagicRules` des items du lanceur (Sorcellerie incarnée, Apothéose arcanique), et si l'effet qu'elles demandent est sur
 * lui (la Sorcellerie innée active).
 */
export function metamagicRulesOf(actor) {
  return Array.from(actor?.items ?? []).map(item => contentOf(item).entry?.metamagicRules).filter(Boolean)
    .map(rule => ({ ...rule, active: carriesEffectFrom(actor, rule.whileEffect) }));
}

/** Les options portées par la carte d'un sort. */
export const usageMetamagic = message => message?.getFlag?.(MODULE_ID, "metamagic") ?? [];

/** Sort ample : la portée d'un sort, doublée ; « contact » (ou moins de 1,50 m) devient 9 m. */
export function distantRange(range) {
  if ( !range ) return range;
  if ( (range.units === "touch") || !(Number(range.value) > 0) ) return { ...range, value: 30, units: "ft" };
  return { ...range, value: Number(range.value) * 2, long: range.long ? Number(range.long) * 2 : range.long };
}

export function eligibleForTwin(activity, level) {
  if ( activity.item?.type !== "spell" ) return false;
  return canTwin({ count: targetCount(activity, { level }), range: rangeUnitsOf(activity),
    affects: activity.target?.affects?.type, area: !!activity.target?.template?.type, projectiles: !!projectilesOf(activity.item) });
}

export function twinPool(actor) {
  return actor?.items?.find(i => ["sorcery-points", "font-of-magic"].includes(i.system?.identifier)
    && Number(i.system?.uses?.max) > 0);
}

export function twinPayment(activity, config) {
  const level = activity.actor?.system?.spells?.[config?.spell?.slot]?.level ?? activity.item?.system?.level ?? 0;
  return { level, cost: twinCost(level), pool: twinPool(activity.actor) };
}
