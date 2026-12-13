/**
 * Liens en marche (SPEC §16.43, Trait ensorcelé) : noter la créature liée à l'attaque, rompre le lien — et le sort — quand elle
 * sort de portée ou passe derrière un abri total, l'oublier quand la concentration tombe. Sur le MJ actif.
 */

import { tetherOfActivity, recordTether, clearTether, tetherItems, tetherBroken } from "../../adapter/spells/tether.mjs";
import { concentrationOn } from "../../adapter/summons/summons.mjs";
import { route } from "../router.mjs";
import { log } from "../shared.mjs";

import { MODULE_ID } from "../../constants.mjs";
import { STEPS } from "../../core/engine/action.mjs";

export async function onTetherResolution(resolution) {
  if ( resolution?.step !== STEPS.DONE || !resolution.plan?.attack ) return;
  const activity = fromUuidSync(resolution.activity ?? "", { strict: false });
  const link = tetherOfActivity(activity);
  if ( link?.role !== "attack" ) return;
  const target = resolution.targets?.find(t => t.hit === true)?.token;
  if ( !target ) {
    await clearTether(activity.item);
    const concentration = concentrationOn(activity.item);
    if ( concentration ) await concentration.delete();
    return;
  }
  await recordTether(activity.item, target);
}

/** Un token a bougé : les liens qui le concernent sont-ils rompus ? */
async function onMove(tokenDoc) {
  // Les lanceurs possibles : les acteurs du monde (PJ liés) et ceux des tokens non liés de la scène.
  const actors = new Set([...game.actors, ...(tokenDoc.parent?.tokens ?? []).filter(t => !t.actorLink && t.actor).map(t => t.actor)]);
  for ( const actor of actors ) {
    for ( const item of tetherItems(actor) ) {
      const why = tetherBroken(item);
      if ( !why ) continue;
      log(`${item.name}: tether broken (${why === "range" ? "out of range" : "Total Cover"}), the spell ends`);
      await clearTether(item);
      const concentration = concentrationOn(item);
      if ( concentration ) await concentration.delete();
    }
  }
}

export function registerTether() {
  route(`${MODULE_ID}.resolution`, onTetherResolution, { executor: true, label: "tether: not recorded" });
  route("moveToken", onMove, { executor: true, label: "tether: break not judged" });
  // Fin du sort (concentration supprimée, quelle qu'en soit la cause) : le lien s'oublie.
  route("deleteActiveEffect", async effect => {
    const actor = effect.parent;
    if ( (actor?.documentName !== "Actor") || !effect.statuses?.has?.("concentrating") ) return;
    for ( const item of tetherItems(actor) ) if ( !concentrationOn(item) ) await clearTether(item);
  }, { executor: true, label: "tether: not forgotten" });
}
