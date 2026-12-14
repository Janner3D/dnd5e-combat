import { MODULE_ID } from "../../constants.mjs";

// 2014 Haste does not impose Incapacitated (notably it does not end concentration).
export const lethargic = effect => effect.flags?.[MODULE_ID]?.hasteLethargy === true;
export const hasLethargy = actor => Array.from(actor?.effects ?? []).some(e => !e.disabled && !e.isSuppressed && lethargic(e));

// Legacy spell copies can carry only one effect. The generic role resolver requires both.
export function legacyHasted(effect, item, content) {
  if ( content.identifier !== "haste" || !content.entry?.limitedAction || lethargic(effect) ) return false;
  if ( effect.statuses?.has?.("hasted") ) return true;
  const sources = Array.from(item?.effects ?? []);
  if ( sources.length !== 1 || sources[0].statuses?.has?.("incapacitated") ) return false;
  const source = sources[0];
  return source.id === effect.id || [effect._stats?.duplicateSource, effect._stats?.compendiumSource]
    .some(uuid => uuid?.endsWith?.(`.ActiveEffect.${source.id}`));
}

export async function applyLethargy(actor, item, source) {
  const movement = actor.system?.attributes?.movement ?? {};
  const changes = ["walk", "fly", "climb", "swim", "burrow"].filter(mode => movement[mode] > 0)
    .map(mode => ({ key: `system.attributes.movement.${mode}`, type: "override", value: "0", priority: 100 }));
  const [created] = await actor.createEmbeddedDocuments("ActiveEffect", [{
    name: source?.name ?? `${item.name} (Lethargy)`, img: source?.img ?? item.img, origin: item.uuid,
    transfer: false, disabled: false, duration: { value: 6, units: "seconds", expiry: null },
    system: { origin: { item: item.uuid }, changes }, flags: { [MODULE_ID]: { hasteLethargy: true } }
  }]);
  return created;
}
