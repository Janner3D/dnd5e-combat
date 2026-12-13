// 2014 rules. Features without a compatible override use their native item activities.
export const WARLOCK = Object.freeze({
  "hurl-through-hell": { hitRider: { effect: "dasHurlThrough14" },
    banishes: ["dasHurlThrough14"], effectEnds: { dasHurlThrough14: "casterTurnEnd" } },
  "pact-of-the-chain": { usageLimits: { uehA2kfgOCKRIqAs: { cost: "action" }, "5W78W2Opzhax0Jcf": { cost: "action" } } },
  "eldritch-smite": { hitRider: { damage: "CXJlzDUkMYU9w9i9", status: "prone", sizeAtMost: "huge", slot: "pact", weapon: "pact-of-the-blade", oncePerTurn: true } },
  "radiant-soul": { triggers: [{ on: "preDamageRoll", oncePerTurn: true, ask: true, oneTarget: true, if: { "activity.isSpell": true, "activity.dealsType": ["radiant", "fire"] },
    do: [{ type: "damage", formula: "@abilities.cha.mod", damageType: "weapon" }] }] },
  "searing-vengeance": { effectEnds: { KOXCayzftTFF9Kam: "currentTurnEnd", "4odkdDU1wBQrCMJ1": "currentTurnEnd" } },
  "dark-ones-own-luck": { rollBonus: { activity: "4A1lkH3i3azHU1YQ", on: ["save", "check"] } }
});
