import { MODULE_ID } from "../../constants.mjs";
import { sleepDice, sleepers } from "../../core/spells/legacy-sleep.mjs";
import { spellCastLevel } from "../../core/engine/usage.mjs";
import { selectAreaTargets } from "../../core/areas/area.mjs";
import { holds } from "../../core/engine/triggers.mjs";
import { factsFor, conditionImmunitiesAgainst, creatureTypeOf } from "../../adapter/engine/facts.mjs";
import { contentOf } from "../../adapter/content/content.mjs";
import { waitForDice } from "../shared.mjs";

const pending = new Set();

/** Executor-only region path. Resolve once per usage even if two createRegion callbacks are queued. */
export async function resolveSleep(area, activity, message) {
  const key = message.uuid ?? message;
  if ( pending.has(key) || message.getFlag(MODULE_ID, "legacySleep") ) return [];
  pending.add(key);
  try {
    return await applySleep(area, activity, message);
  } finally {
    pending.delete(key);
  }
}

async function applySleep(area, activity, message) {
  const { item, actor: source } = activity;
  const rule = contentOf(item).entry?.targets?.unaffectedIf;
  const unique = new Map();
  for ( const target of selectAreaTargets(area.candidates, { ...area, affects: "", excludeOrigin: false, max: null }) ) {
    const actor = fromUuidSync(target.token, { strict: false })?.actor;
    if ( !actor || unique.has(actor.uuid) ) continue;
    const immunities = conditionImmunitiesAgainst(actor, source);
    unique.set(actor.uuid, {
      actor, token: target.token, hp: Number(actor.system.attributes?.hp?.value),
      unconscious: actor.statuses?.has("unconscious") || actor.statuses?.has("sleeping"),
      immune: creatureTypeOf(actor) === "undead" || immunities.includes("charmed") || immunities.includes("unconscious")
        || (!!rule && holds(rule, factsFor({ target: actor, source, activity })))
    });
  }
  const roll = await new Roll(sleepDice(spellCastLevel(item)) + "d8").evaluate();
  const rolled = await roll.toMessage({ speaker: message.speaker, flavor: "Sleep — HP pool" });
  await waitForDice(rolled);
  const selected = sleepers([...unique.values()], roll.total);
  await message.setFlag(MODULE_ID, "legacySleep", { pool: roll.total });
  for ( const { actor } of selected ) {
    await actor.createEmbeddedDocuments("ActiveEffect", [{
      name: item.name, img: item.img, origin: item.uuid, statuses: ["unconscious"],
      duration: { value: 60, units: "seconds" },
      system: { origin: { item: item.uuid, activity: activity.uuid, message: message.uuid } }
    }]);
  }
  return selected.map(s => s.token);
}
