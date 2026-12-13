/** Legacy shield nonproficiency uses armor penalties without removing the AC bonus. */
import { armorHampers } from "../../adapter/items/armor-training.mjs";
import { route } from "../router.mjs";
import { log } from "../shared.mjs";

/** Sur le client qui lance : Désavantage au test ou à la sauvegarde de Force ou de Dextérité en armure sans formation. */
function onPreRoll(config) {
  const actor = config?.subject;
  const roll = config?.rolls?.[0];
  const armor = (actor?.documentName === "Actor") ? armorHampers(actor, config.ability) : null;
  if ( !armor || !roll ) return true;
  roll.options ??= {};
  roll.options.disadvantage = true;
  log(`${actor.name}: ${config.ability} roll with Disadvantage (${armor.name} worn without armor training)`);
  return true;
}

export function registerArmorTraining() {
  route("dnd5e.preRollAbilityCheckV2", onPreRoll, { label: "armor training: ability check Disadvantage" });
  route("dnd5e.preRollSavingThrowV2", onPreRoll, { label: "armor training: saving throw Disadvantage" });

}
