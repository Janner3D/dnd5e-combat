/** Armor or shield nonproficiency penalizes Strength and Dexterity rolls and prevents spellcasting. */
/** Les caractéristiques dont les tests d20 ont le Désavantage. */
export const UNTRAINED_ABILITIES = Object.freeze(["str", "dex"]);

const untrained = item => !!item && (Number(item.system?.proficiencyMultiplier ?? 1) === 0);

/** L'armure portée sans formation, ou null (un personnage seulement). */
export function untrainedArmor(actor) {
  if ( actor?.type !== "character" ) return null;
  const armor = actor.system.attributes?.ac?.equippedArmor ?? null;
  return untrained(armor) ? armor : untrainedShield(actor);
}

/** Le bouclier porté sans formation, ou null (un personnage seulement). */
export function untrainedShield(actor) {
  if ( actor?.type !== "character" ) return null;
  const shield = actor.system.attributes?.ac?.equippedShield ?? null;
  return untrained(shield) ? shield : null;
}

/** Ce test d20 (caractéristique) a-t-il le Désavantage de l'armure sans formation ? Rend l'armure, ou null. */
export function armorHampers(actor, ability) {
  return UNTRAINED_ABILITIES.includes(ability) ? untrainedArmor(actor) : null;
}
