import { identifierOf } from "../../adapter/content/content.mjs";
/**
 * Forme sauvage en marche (SPEC §16.39) : le druide choisit une forme connue (ui/wildshape.mjs), l'activité est utilisée
 * (utilisation de Forme sauvage, action Bonus, carte), puis le MJ actif le transforme ; la forme prend fin par l'action Bonus
 * « Reprendre sa forme », à la fin de sa durée, ou quand le druide est Neutralisé ou tombe à 0 PV.
 */

import { beastOverflow } from "../../core/characters/legacy.mjs";
import { MODULE_ID } from "../../constants.mjs";
import { needsCheck } from "../../core/engine/requests.mjs";
import { isWildShape, transformActor, revertForm, isWildShaped, formShouldEnd, expiredForms, knownForms, formInfo, formRefusedBy } from "../../adapter/characters/wildshape.mjs";
import { route } from "../router.mjs";
import { log, viaActiveGM } from "../shared.mjs";
import { relaunchUse } from "../engine/relaunch.mjs";

export const TRANSFORM_QUERY = `${MODULE_ID}.transform`;
export const REVERT_QUERY = `${MODULE_ID}.revertForm`;

/** Côté MJ actif : transformer l'acteur, pour un joueur qui le possède. */
async function handleTransform({ actor: actorUuid, source: sourceUuid, activity: activityUuid }, { user }={}) {
  const actor = await fromUuid(actorUuid);
  const source = await fromUuid(sourceUuid);
  const activity = await fromUuid(activityUuid);
  if ( !actor || !source || !activity || (user && !actor.testUserPermission(user, "OWNER")) ) return false;
  // §472 : d'un joueur, l'activité de Forme sauvage est celle de l'acteur, la forme l'une de ses formes connues, et son profil la permet.
  if ( needsCheck(user) ) {
    const info = await formInfo(sourceUuid);
    if ( !isWildShape(activity) || (activity.actor?.uuid !== actor.uuid) || !knownForms(actor).forms.includes(sourceUuid)
      || !info || formRefusedBy(activity, info) ) {
      console.warn(`${MODULE_ID} | transform query from ${user.name} refused: ${source.name} is not a form ${actor.name} may take`);
      return false;
    }
  }
  const shaped = await transformActor(actor, source, activity);
  if ( shaped ) log(`${actor.name} takes the form of ${source.name}`);
  return !!shaped;
}

/** Les retours en cours : à 0 PV, l'état Inconscient arrive aussitôt — deux déclencheurs, un seul retour. */
const reverting = new Set();

/** Côté MJ actif : revenir à la forme d'origine. */
async function handleRevert({ actor: actorUuid, reason=null }, { user }={}) {
  if ( reverting.has(actorUuid) ) return false;
  const actor = await fromUuid(actorUuid);
  if ( reverting.has(actorUuid) || !isWildShaped(actor) || (user && !actor.testUserPermission(user, "OWNER")) ) return false;
  reverting.add(actorUuid);
  try {
    const overflow = (actor.system.attributes.hp.value === 0)
      ? Number(actor.getFlag(MODULE_ID, "wildShape")?.overflow) || 0 : 0;
    const original = await revertForm(actor);
    if ( original && Number.isFinite(overflow) && (overflow > 0) ) await original.applyDamage(overflow);
    if ( original ) log(`${original.name} returns to their true form${reason ? ` (${reason})` : ""}`);
    return !!original;
  } finally { reverting.delete(actorUuid); }
}

/** Par le MJ actif, ou ici si l'on est lui. */
function asGM(query, handler, payload) {
  return viaActiveGM(query, handler, payload, { timeout: 20000, noGm: "Forme.SansMJ", fallback: false, label: "Wild Shape" });
}

/**
 * §16.39 : intention « prendre cette forme » (fenêtre des formes connues, ui/wildshape.mjs) — l'utilisation suspendue repart,
 * sans que dnd5e demande une créature (un profil qu'il ne connaît pas : `_finalizeUsage` n'ouvre alors pas le compendium,
 * documents/activity/transform.mjs:113-124), la forme choisie notée ; la transformation suit l'utilisation (ci-dessous).
 * @param {Activity} activity
 * @param {[object, object, object]} usage
 * @param {string} formUuid
 */
export function takeForm(activity, [config, dialog, message], formUuid) {
  const unlimited = activity.actor?.items?.some(i => identifierOf(i).id === "archdruid");
  const use = { ...config, ...(unlimited ? { consume: false } : {}), transform: { ...(config?.transform ?? {}), profile: MODULE_ID },
    [MODULE_ID]: { ...(config?.[MODULE_ID] ?? {}), wildForm: formUuid } };
  return relaunchUse(activity, use, { ...(dialog ?? {}), configure: false }, message);
}

/** Intention « reprendre sa forme » (menu du clic droit) : l'action Bonus de la fiche transformée, légalité comprise. */
export function leaveForm(activity, event=null) {
  return activity.use(event ? { event } : {});
}

async function onPostUse(activity, usageConfig) {
  const ours = usageConfig?.[MODULE_ID] ?? {};
  // Transformation : après l'utilisation (dépense, action Bonus, carte), sur la forme choisie.
  if ( ours.wildForm && isWildShape(activity) ) {
    await asGM(TRANSFORM_QUERY, handleTransform, { actor: activity.actor.uuid, source: ours.wildForm, activity: activity.uuid });
    return;
  }
  // « Reprendre sa forme » : l'item posé sur la fiche transformée.
  if ( activity.item?.getFlag(MODULE_ID, "revertForm") ) {
    await asGM(REVERT_QUERY, handleRevert, { actor: activity.actor.uuid, reason: "Bonus Action" });
  }
}

/** Neutralisé ou 0 PV : la forme cesse. MJ actif. */
async function endIfNeeded(actor, reason) {
  if ( !formShouldEnd(actor) ) return;
  await handleRevert({ actor: actor.uuid, reason });
}

export function registerWildShape() {
  // Carry damage on the same change as HP so the GM sees it even for a player-owned roll.
  route("dnd5e.preApplyDamage", (actor, amount, updates, options) => {
    if ( !isWildShaped(actor) || !updates ) return;
    const hp = actor.system.attributes.hp;
    // Keep a pending knockout intact if another zero-damage event arrives while the GM is reverting the form.
    if ( (hp.value === 0) && !(updates["system.attributes.hp.value"] > 0) ) return;
    const overflow = beastOverflow({ hp: hp.value, temp: hp.temp ?? 0, amount, absorbed: options?.[MODULE_ID]?.absorbed ?? 0,
      remaining: updates["system.attributes.hp.value"] });
    if ( overflow || actor.getFlag(MODULE_ID, "wildShape")?.overflow ) updates["flags." + MODULE_ID + ".wildShape.overflow"] = overflow;
  }, { label: "Wild Shape: excess damage" });
  route("dnd5e.postUseActivity", onPostUse, { label: "Wild Shape: transformation not done" });
  route("updateActor", (actor, changes) => {
    if ( !isWildShaped(actor) || !foundry.utils.hasProperty(changes, "system.attributes.hp") ) return null;
    return endIfNeeded(actor, "0 Hit Points");
  }, { executor: true, label: "Wild Shape: end at 0 Hit Points" });
  route("updateToken", (token, changes) => {
    if ( !isWildShaped(token.actor) || !foundry.utils.hasProperty(changes, "delta.system.attributes.hp") ) return null;
    return endIfNeeded(token.actor, "0 Hit Points");
  }, { executor: true, label: "Wild Shape: unlinked token at 0 Hit Points" });
  route("createActiveEffect", effect => {
    const actor = effect.parent;
    return (actor?.documentName === "Actor") && isWildShaped(actor) ? endIfNeeded(actor, "Incapacitated") : null;
  }, { executor: true, label: "Wild Shape: end if Incapacitated" });
  route("updateWorldTime", async worldTime => {
    for ( const actor of expiredForms(worldTime) ) await handleRevert({ actor: actor.uuid, reason: "duration elapsed" });
  }, { executor: true, label: "Wild Shape: end of duration" });
  CONFIG.queries[TRANSFORM_QUERY] = handleTransform;
  CONFIG.queries[REVERT_QUERY] = handleRevert;
}
