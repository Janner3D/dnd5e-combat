/** Legacy Sharpshooter / Great Weapon Master. Store the decision on the attack message, never the actor. */
import { MODULE_ID } from "../../constants.mjs";
import { powerFeatFor } from "../../core/attack/legacy-weapons.mjs";
import { contentOf, identifierOf } from "../../adapter/content/content.mjs";
import { timedWait } from "../../adapter/table/dialogs.mjs";
import { route } from "../router.mjs";
import { esc } from "../shared.mjs";

export function choosePowerAttack(config, dialog, message) {
  // dnd5e 6 can remember a mastery on an imported weapon. Do not advertise or pass that choice.
  delete config.mastery;
  if ( config.rolls?.[0]?.options ) delete config.rolls[0].options.mastery;
  if ( dialog?.options?.masteryOptions ) dialog.options.masteryOptions = [];
  const activity = config.subject;
  const feat = powerFeatFor(activity, config.attackMode);
  if ( !feat || !config.rolls?.[0] || !message?.data ) return true;
  const item = Array.from(activity.actor?.items ?? []).find(i => i.type === "feat" && identifierOf(i).id === feat && !contentOf(i).withoutDas);
  if ( !item ) return true;
  const chosen = config[MODULE_ID]?.powerAttack;
  if ( chosen === false ) return true;
  if ( chosen === feat ) {
    const roll = config.rolls[0];
    roll.parts = [...(roll.parts ?? []), "-5"];
    foundry.utils.setProperty(message, `data.flags.${MODULE_ID}.powerAttack`, feat);
    return true;
  }
  // preRollAttackV2 is synchronous. Resume with the same selections, targets and caller options,
  // matching the established DAS ammunition hook. Never replay generated roll parts or bonuses.
  timedWait({
    window: { title: item.name, icon: "fa-solid fa-crosshairs" },
    content: `<p>${esc(activity.item.name)} — ${esc(item.name)}?</p>`,
    buttons: [
      { action: "normal", label: "±0", default: true },
      { action: "power", label: "−5 / +10" }
    ]
  }, { fallback: "normal", awaiting: { actor: activity.actor, kind: "choice" } }).then(answer => {
    if ( answer === null ) return;
    const { event, ability, attackMode, ammunition, advantage, disadvantage, target, rollMode } = config;
    return activity.rollAttack({
      event, ability, attackMode, ammunition, advantage, disadvantage, target, rollMode,
      [MODULE_ID]: { ...config[MODULE_ID], modeChosen: true, ammoChosen: true, powerAttack: answer === "power" ? feat : false }
    }, dialog, message);
  }).catch(err => console.error(`${MODULE_ID} | power attack`, err));
  return false;
}

/** Flat damage is added to exactly one part. Critical hits still double dice only. */
export function powerDamage(config) {
  const feat = config[MODULE_ID]?.powerAttack;
  if ( !feat || feat !== powerFeatFor(config.subject, config.attackMode) ) return true;
  const base = config.rolls?.find(r => r.base) ?? config.rolls?.[0];
  if ( base ) base.parts = [...(base.parts ?? []), "10"];
  return true;
}

export function registerPowerAttack() {
  route("dnd5e.preRollAttackV2", choosePowerAttack, { cancellable: true, label: "2014 power attack" });
  route("dnd5e.preRollDamageV2", powerDamage, { cancellable: true, label: "2014 power damage" });
}
