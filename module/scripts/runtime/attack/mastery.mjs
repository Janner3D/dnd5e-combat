/**
 * There is no weapon mastery in 2014. Preserve only the lifecycle of the
 * barbarian's Reckless Attack marker, stored under its original flag.
 */
import { MODULE_ID } from "../../constants.mjs";
import { marksOn } from "../../adapter/attack/mastery.mjs";
import { combatSceneActors } from "../../adapter/turn/turn.mjs";
import { route } from "../router.mjs";

// Retained for upstream menu imports. Legacy weapons offer no choices.
export async function setStandingMastery() { return null; }

export function registerMastery() {
  route("combatTurnChange", async (combat, prior, current) => {
    if ( !current?.combatantId ) return;
    for ( const actor of combatSceneActors(combat) ) {
      const ids = marksOn(actor, "reckless")
        .filter(effect => effect.getFlag(MODULE_ID, "mastery").combatant === current.combatantId)
        .map(effect => effect.id);
      if ( ids.length ) await actor.deleteEmbeddedDocuments("ActiveEffect", ids);
    }
  }, { executor: true, label: "Reckless Attack expiry" });
}
