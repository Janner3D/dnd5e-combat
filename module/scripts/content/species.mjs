// 2014 rules. Features without a compatible override use their native item activities.
export const SPECIES = Object.freeze({
  "naturally-stealthy": { hidesBehindLarger: true },
  "brave": { saveAdvantage: ["frightened"] },
  "dwarven-resilience": { saveAdvantage: ["poisoned"] },
  "relentless-endurance": { endurance: true },
  "stones-endurance": { triggers: [{ on: "isHit", do: [{ type: "use", activity: "vrWhAQ6Bj4gznxHq" }, { type: "reduce" }] }] }
});
