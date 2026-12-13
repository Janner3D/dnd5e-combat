/** A 2014 druid can choose any beast they have seen within the CR and speed limits. */
export function knownFormsMax(druidLevel) {
  return druidLevel >= 2 ? Infinity : 0;
}

export function beastLimits(level, moon=false) {
  const standard = level >= 8 ? 1 : level >= 4 ? 0.5 : 0.25;
  const maxCr = level < 2 ? -1 : moon ? Math.max(1, Math.floor(level / 3)) : standard;
  return { maxCr, types: ["beast"], noMovement: level < 4 ? ["swim", "fly"] : level < 8 ? ["fly"] : [] };
}

/**
 * Pourquoi cette forme n'est pas permise par ce profil, ou null.
 * @param {{cr: number|null, type: string|null, fly: number}} form        La créature (FP, type, vitesse de vol).
 * @param {{maxCr: number|null, types: string[], noMovement: string[]}} limits  Le profil de l'activité.
 * @returns {"cr"|"type"|"fly"|null}
 */
export function formRefusal(form, { maxCr=null, types=[], noMovement=[] }={}) {
  if ( Number.isFinite(maxCr) && Number.isFinite(form.cr) && (form.cr > maxCr) ) return "cr";
  if ( types.length && !types.includes(form.type) ) return "type";
  if ( noMovement.includes("fly") && (form.fly > 0) ) return "fly";
  if ( noMovement.includes("swim") && (form.swim > 0) ) return "swim";
  return null;
}

/** Return when unconscious, dead, or reduced to zero beast HP. */
export function formMustEnd({ hp, statuses=[] }) {
  return (Number.isFinite(hp) && (hp <= 0)) || statuses.some(s => ["dead", "unconscious"].includes(s));
}

/**
 * Issue #370: what to do with the original actor's concentrations when a Wild Shape ends. Shape-shifting does not break
 * Concentration (2014), so the form carries a copy of each concentration effect under the same id; whatever changed in the
 * form wins. Ids only.
 * @param {string[]} formIds      Concentration effect ids on the form.
 * @param {string[]} originalIds  Concentration effect ids on the original actor.
 * @returns {{remove: string[], add: string[], keep: string[]}}  `remove`: ended in the form; `add`: started in the form;
 *   `keep`: held through the form.
 */
export function concentrationSync(formIds=[], originalIds=[]) {
  const form = new Set(formIds);
  const original = new Set(originalIds);
  return {
    remove: [...original].filter(id => !form.has(id)),
    add: [...form].filter(id => !original.has(id)),
    keep: [...form].filter(id => original.has(id))
  };
}
