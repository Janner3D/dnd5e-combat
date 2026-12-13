// 2014 rules. Features without a compatible override use their native item activities.
export const WIZARD = Object.freeze({
  "bladesinger-extra-attack": { spellsInAttack: { maxLevel: 0, class: "wizard" } },
  "arcane-recovery": { slotRecovery: { class: "wizard", maxLevel: 5 } },
  "sculpt-spells": { sculptSpells: true },
  "overchannel": { overchannel: { class: "wizard", maxLevel: 5, die: 12 } },
  "empowered-evocation": { triggers: [{ on: "preDamageRoll", oncePerCast: true,
    if: { "activity.isSpell": true, "activity.school": "evo", "activity.classSpell": "wizard" },
    do: [{ type: "damage", formula: "@abilities.int.mod", damageType: "weapon" }] }] },
  "illusory-self": { triggers: [{ on: "isHit", do: [{ type: "use", activity: "DEHSJ0MTQQkQ99wp" }, { type: "miss" }] }] },
  "spell-resistance": { saveAdvantage: ["magic"] },
  "projected-ward": { triggers: [{ on: "allyIsDamaged", if: { "target.nearSelf": { distance: 30, units: "ft" }, "self.seesTarget": true },
    do: [{ type: "use", activity: "THaODa86JJaeoWfL", consume: false }, { type: "absorb" }] }] },
  "portent": { portent: { dice: 2 } },
  "greater-portent": { portent: { dice: 3 } }
});
