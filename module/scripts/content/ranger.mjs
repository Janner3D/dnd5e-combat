// 2014 rules. Features without a compatible override use their native item activities.
export const RANGER = Object.freeze({
  "natures-veil": { effectEnds: { NOSQczI2MCQ5Ha8F: "casterTurnEnd" } },
  "hunters-mark": { triggers: [{ on: "preDamageRoll", if: { "activity.isAttack": true, "activity.isWeapon": true, "target.hasEffectFrom": "hunters-mark" }, do: [{ type: "damage", formula: "1d6", damageType: "weapon" }] }] },
  "hunters-prey": { triggers: [{ on: "preDamageRoll", oncePerTurn: true, if: { "activity.isWeapon": true, "target.wounded": true },
    do: [{ type: "damage", formula: "1d8", damageType: "weapon" }] }] },
  "defensive-tactics": { hitDefense: true }
});
