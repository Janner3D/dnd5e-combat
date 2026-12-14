import { twoWeaponEligible } from "../../core/attack/legacy-weapons.mjs";
import { contentOf, identifierOf } from "../content/content.mjs";

/** Use a real legacy feat instead of the system's Enhanced Dual Wielding flag. */
export function hasDualWielder(actor) {
  return Array.from(actor?.items ?? []).some(i => i.type === "feat" && identifierOf(i).id === "dual-wielder" && !contentOf(i).withoutDas);
}

/** Keep the system's labels and dividers. Only a melee weapon can be used for two-weapon fighting. */
export function legacyAttackModes(activity, modes=activity?.item?.system?.attackModes ?? []) {
  if ( activity?.item?.type !== "weapon" || activity.type !== "attack" || !modes.length ) return modes;
  const light = activity.item.system.properties?.has("lgt");
  const eligible = twoWeaponEligible(activity, "offhand", !light && hasDualWielder(activity.actor));
  const thrown = modes.some(m => m.value === "thrown");
  const result = modes.filter(m => !m.value?.endsWith("offhand") || (eligible && (m.value === "offhand" || thrown)));
  if ( eligible ) {
    for ( const [base, value] of [["oneHanded", "offhand"], ["thrown", "thrown-offhand"]] ) {
      const index = result.findIndex(m => m.value === base);
      if ( index < 0 || result.some(m => m.value === value) ) continue;
      result.splice(index + 1, 0, { value, label: CONFIG.DND5E.attackModes[value].label });
    }
  }
  return result;
}
