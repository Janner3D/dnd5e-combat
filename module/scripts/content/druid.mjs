// 2014 rules. Features without a compatible override use their native item activities.
export const potentSpellcasting = cls => ({ triggers: [{ on: "preDamageRoll", if: { "activity.cantripOf": cls },
  do: [{ type: "damage", formula: "@abilities.wis.mod", damageType: "weapon" }] }] });

export const DRUID = Object.freeze({
  "cosmic-omen": { triggers: [
    { on: "enemyAttacks", if: { "source.nearSelf": { distance: 30, units: "ft" }, "self.seesSource": true },
      do: [{ type: "use", activity: "RUVw6UxNL4FIdDrJ" }, { type: "penalty", formula: "1d6" }] },
    { on: "allyAttacks", if: { "source.nearSelf": { distance: 30, units: "ft" }, "self.seesSource": true },
      do: [{ type: "use", activity: "nu3AqVu9lyqeFwr3" }, { type: "bonus", formula: "1d6" }] }
  ] },
  "natures-ward": { grantsConditionImmunities: ["poisoned"] },
  "natural-recovery": { slotRecovery: { class: "druid", maxLevel: 5, activity: "u0UF6WePUutyp6e6" } }
});
