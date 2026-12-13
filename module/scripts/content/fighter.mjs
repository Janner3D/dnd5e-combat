// 2014 rules. Features without a compatible override use their native item activities.
export const FIGHTER = Object.freeze({
  "rally": { ranges: { uyAnJsUHU2Aek9Lk: { value: 30, units: "ft" } } },
  "interception": { ranges: { Hjm3PZRt6NdVXiFa: { value: 5, units: "ft" } },
    triggers: [{ on: "allyIsHit", if: { "target.nearSelf": { distance: 5, units: "ft" }, "target.isSelf": false, "self.seesSource": true,
      any: [{ "self.hasShield": true }, { "self.wieldsWeapon": true }] },
      do: [{ type: "use", activity: "Hjm3PZRt6NdVXiFa", target: "target" }, { type: "reduce" }] }] },
  "survivor": { turnStartHeal: { activity: "5Fo0QwzexIPyLP3W", bloodied: true } },
  "action-surge": { grantsAction: true, usageLimits: { jtpVG47zPBUI0CZ5: { oncePerTurn: true } } },
  "indomitable": { rollBonus: { activity: "84EBzlT1nDmNqhqM", on: ["save"], reroll: { bonus: "0" } },
    usageLimits: { "84EBzlT1nDmNqhqM": { cost: "free" } } },
  "psionic-power": { hitRider: { pays: "psionic-power", damage: "FxJXB4BPlBnJLF7q", oncePerTurn: true },
    usageLimits: { FxJXB4BPlBnJLF7q: { cost: "free" } },
    triggers: [
      { on: "isHit", do: [{ type: "use", activity: "IasIclPwvvEjwvzf" }, { type: "reduce" }] },
      { on: "allyIsHit", if: { "target.nearSelf": { distance: 30, units: "ft" }, "target.isSelf": false, "self.seesTarget": true },
        do: [{ type: "use", activity: "IasIclPwvvEjwvzf", target: "target" }, { type: "reduce" }] }
    ] },
  "great-weapon-fighting": { greatWeaponFighting: true },
  "thrown-weapon-fighting": { thrownDamage: 2 },
  "disarming-attack": {
    hitRider: { pays: "combat-superiority", damage: "mlUC7IiS8ZyTvDpZ", save: "5y3EDGj0EGN3xVzO", weaponDamage: true },
    triggers: [{ on: "failedSave", do: [{ type: "disarm" }] }]
  },
  "distracting-strike": {
    hitRider: { pays: "combat-superiority", damage: "DBgCFax1iS3mobyw", effect: "GrJWQnC7ueEa7U4l", weaponDamage: true },
    triggers: [{ on: "preAttackRoll", via: "effect", if: { "target.hasEffect": "distracting-strike", not: { "target.hasEffectFrom": "distracting-strike" } },
      do: [{ type: "advantage" }, { type: "consume", side: "target" }] }]
  },
  "goading-attack": {
    hitRider: { pays: "combat-superiority", damage: "IxCIr1UxK0rqi5De", save: "YZDchvLnuCD6xMkF", weaponDamage: true },
    noDamage: ["YZDchvLnuCD6xMkF"],
    triggers: [{ on: "preAttackRoll", via: "effect", if: { "source.hasEffect": "goading-attack", not: { "source.hasEffectFromTarget": "goading-attack" } },
      do: [{ type: "disadvantage" }] }]
  },
  "menacing-attack": { hitRider: { pays: "combat-superiority", damage: "DCKmEG3Vy2gvxpKH", save: "b6LpZcPAmrfgo5hc", weaponDamage: true } },
  "pushing-attack": {
    hitRider: { pays: "combat-superiority", damage: "E8n2vBez77Swvt8l", save: "IFAKr2EogbOKzFSk", sizeAtMost: "lg", weaponDamage: true },
    triggers: [{ on: "failedSave", do: [{ type: "move", mode: "push", distance: 15, units: "ft" }] }]
  },
  "trip-attack": {
    hitRider: { pays: "combat-superiority", damage: "vOstpOszbeITGlUP", save: "EVY5IoXOorEfQbCr", sizeAtMost: "lg", weaponDamage: true },
    triggers: [{ on: "failedSave", do: [{ type: "status", status: "prone" }] }]
  },
  "maneuvering-attack": { hitRider: { pays: "combat-superiority", damage: "y91hZshSUPoqsrpq", weaponDamage: true } },
  "parry-maneuver": { triggers: [{ on: "isHit", if: { "activity.isMelee": true }, do: [{ type: "use", activity: "F4UxiihGgkdv4orJ" }, { type: "reduce" }] }] },
  "feinting-attack": {
    noDamage: ["Utu8uaZOMepShbyw"],
    pendingDie: { activity: "Utu8uaZOMepShbyw", against: "target" },
    triggers: [{ on: "preAttackRoll", via: "effect", if: { "target.hasEffectFrom": "feinting-attack" }, do: [{ type: "advantage" }, { type: "consume", side: "target" }] }]
  },
  "riposte": { triggers: [{ on: "isMissed", if: { "activity.isMelee": true }, do: [{ type: "use", target: "source", activity: "QhxT9ZuZXmHGlrnT", weapon: true }] }] },
  "precision-attack": { rollBonus: { activity: "WrckriM4bPU6NS38", on: ["attack"] } },
  "ambush": { rollBonus: { activity: "HiargkiZgN4q8kg6", on: ["check", "initiative"], skills: ["ste"] } },
  "commanding-presence": { rollBonus: { activity: "WYWuaoPWf2Vy5olB", on: ["check"], skills: ["itm", "prf", "per"] } },
  "tactical-assessment": { rollBonus: { activity: "qx70O22QGfH0MryE", on: ["check"], skills: ["his", "inv", "ins"] } },
  "sweeping-attack": { sweep: { activity: "P9XWzKIH1sEvsOtC" } },
  "bait-and-switch": { swapPlaces: { activity: "nYe2l7Rml0qyFbf6" }, rolledAc: { activity: "nYe2l7Rml0qyFbf6", effect: "8HUDgkIN8xvG2BAm", to: "choose" } }
});
