/** Legacy PHB weapon categories are independent of an individual attack's range. */
function weaponClass(activity) {
  const item = activity?.item;
  if ( activity?.type !== "attack" || item?.type !== "weapon" || activity.attack?.type?.classification !== "weapon" ) return null;
  const category = item.system?.type?.value;
  if ( ["simpleM", "martialM"].includes(category) ) return "melee";
  if ( ["simpleR", "martialR"].includes(category) ) return "ranged";
  return null;
}

/** Return the feat that can trade accuracy for damage, before checking ownership. */
export function powerFeatFor(activity, mode) {
  const kind = weaponClass(activity);
  if ( !kind ) return null;
  const weapon = activity.item.system;
  if ( !(Number(weapon.proficiencyMultiplier ?? weapon.proficient ?? 0) >= 1) ) return null;
  if ( kind === "ranged" && activity.attack.type.value === "ranged" ) return "sharpshooter";
  if ( kind === "melee" && activity.attack.type.value === "melee" && mode !== "ranged" && !mode?.startsWith("thrown") && weapon.properties?.has("hvy") ) {
    return "great-weapon-master";
  }
  return null;
}

/** Both weapons must be one-handed melee weapons. Thrown mode remains eligible. */
export function twoWeaponEligible(activity, mode, dualWielder) {
  if ( weaponClass(activity) !== "melee" || mode === "twoHanded" ) return false;
  const properties = activity.item.system.properties;
  return !properties?.has("two") && (!!dualWielder || properties?.has("lgt") === true);
}
