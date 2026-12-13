// 2014 rules. Features without a compatible override use their native item activities.
export const CLERIC = Object.freeze({
  "warding-flare": { triggers: [{ on: "enemyAttacks", if: { "source.nearSelf": { distance: 30, units: "ft" }, "self.seesSource": true },
    do: [{ type: "use", activity: "dnd5eactivity000" }, { type: "disadvantage" }] },
    // §438 : Manuel 3.0.0 — à partir du niveau 6, l'Éclat est l'activité `6V4FAVqgjzctbpoC` (les PV temporaires d'Éclat amélioré en
    // plus) et `dnd5eactivity000` est cachée : seule l'activité visible à ce niveau est proposée (adapter/engine/level-gate.mjs, `levelHidden`).
    { on: "enemyAttacks", if: { "source.nearSelf": { distance: 30, units: "ft" }, "self.seesSource": true },
      do: [{ type: "use", activity: "6V4FAVqgjzctbpoC" }, { type: "disadvantage" }] }] },
  "supreme-healing": { supremeHealing: true },
  "preserve-life": { pickTargets: { activities: ["dnd5eactivity000"], radius: 30, units: "ft", self: true, check: "allies", filter: "bloodied" },
    healPool: { activities: ["dnd5eactivity000"], cap: "halfMax", choose: true } },
  "blessing-of-the-trickster": { effectDurations: { "1PrZ25K0vYo5oLtP": { seconds: 86400 } }, effectsExpire: "longRest" },
  "avatar-of-battle": { grantsResistances: ["bludgeoning", "piercing", "slashing"] },
  "disciple-of-life": { discipleOfLife: true },
  "blessed-healer": { blessedHealer: true }
});
