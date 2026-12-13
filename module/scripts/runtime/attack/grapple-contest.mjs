/** 2014 special melee attacks. Keep the native activity's effect choice and undo pipeline. */
import { INCAPACITATING } from "../../core/effects/conditions.mjs";
import { bestSkill, contestOutcome } from "../../core/rolls/contest.mjs";
import { askChoice } from "../../adapter/engine/choices.mjs";
import { announceContest } from "../../adapter/rolls/contest.mjs";
import { sizeRankOf } from "../../adapter/attack/grapple.mjs";
import { targetRoll } from "../rolls/contest.mjs";
import { loc } from "../shared.mjs";

export async function defenseSkill(actor, item, auto=null) {
  const skills = ["ath", "acr"];
  const bonuses = Object.fromEntries(skills.map(k => [k, actor.system.skills?.[k]?.total ?? 0]));
  const best = bestSkill(bonuses, skills);
  if ( auto === "none" || auto === "first" ) return best;
  const choice = await askChoice(actor, {
    actor: actor.uuid, item, prompt: actor.name,
    options: [best, ...skills.filter(k => k !== best)].map(id => ({ id,
      label: `${CONFIG.DND5E.skills[id]?.label ?? id} (${bonuses[id]})` }))
  });
  return skills.includes(choice?.id) ? choice.id : best;
}

export async function requestGrappleContests(activity, targets, { auto=null }={}) {
  const actor = activity?.actor;
  const events = [];
  for ( const entry of targets ) {
    const target = await fromUuid(entry.token);
    const defender = target?.actor;
    const event = { type: "saveRolled", actor: entry.actor, total: null, messageId: null, contest: { won: false } };
    events.push(event);
    if ( !actor || !defender || actor.uuid === defender.uuid ) continue;
    if ( sizeRankOf(defender) > sizeRankOf(actor) + 1 ) {
      ui.notifications.warn(loc("Retour.TropGrand"));
      continue;
    }
    if ( INCAPACITATING.some(status => defender.statuses?.has(status)) ) {
      event.contest.won = true;
      continue;
    }
    const skill = await defenseSkill(defender, activity.name || activity.item.name, auto);
    const mine = await targetRoll(actor, ["ath"]);
    const theirs = await targetRoll(defender, [skill]);
    if ( !mine || !theirs ) continue;
    const outcome = contestOutcome(mine.total, theirs.total);
    const message = await announceContest({ actor, target, mine, theirs, outcome, item: activity.item });
    event.total = theirs.total;
    event.messageId = message?.id ?? null;
    event.contest = { won: outcome === "win", tie: outcome === "tie", attack: mine.total, skill };
  }
  return events;
}
