/** A nonlethal melee hit stabilizes at zero. Recovery requires actual healing. */
import { MODULE_ID } from "../../constants.mjs";
import { KNOCKED_OUT_FLAG, isKnockedOut } from "../../adapter/health/knockout.mjs";
import { route } from "../router.mjs";
import { locEsc, say } from "../shared.mjs";

async function onActorUpdate(actor, changes) {
  if ( !isKnockedOut(actor) ) return;
  const hp = foundry.utils.getProperty(changes, "system.attributes.hp.value");
  if ( !Number.isFinite(hp) ) return;
  await actor.unsetFlag(MODULE_ID, KNOCKED_OUT_FLAG);
  if ( hp <= 0 ) return;
  if ( actor.statuses.has("unconscious") ) await actor.toggleStatusEffect("unconscious", { active: false });
  await say({ actor }, locEsc("Assomme.Reveil", { name: actor.name }));
}

// Surprise is determined by the GM for each combatant, never by one unseen enemy alone.
export async function clearSurprise(combat, prior, current) {
  if ( !prior?.combatantId || (prior.round === current?.round && prior.turn === current?.turn
    && prior.combatantId === current?.combatantId) ) return;
  const actor = combat.combatants.get(prior.combatantId)?.actor;
  if ( actor?.statuses?.has("surprised") ) await actor.toggleStatusEffect("surprised", { active: false });
}

export function registerKnockout() {
  route("updateActor", onActorUpdate, { executor: true, label: "knocked out: not woken up" });
  route("combatTurnChange", clearSurprise, { executor: true, label: "Surprise expiry" });
}
