// 2014 rules. Features without a compatible override use their native item activities.
export const BARD = Object.freeze({
  "peerless-skill": { rollBonus: { activity: "dnd5eactivity000", on: ["check"] } },
  "countercharm": { aura: { whileActive: true, includeSelf: true, affects: "ally", radius: 30, units: "ft",
    changes: [{ key: "flags.dnd5e-combat.countercharm", value: "1", type: "override" }] } },
  "cutting-words": { triggers: [
    { on: "isHit", if: { "target.within": { distance: 60, units: "ft" }, "target.seesSource": true }, do: [{ type: "use" }, { type: "penalty", formula: "@scale.bard.inspiration" }] },
    { on: "allyIsHit", if: { "source.nearSelf": { distance: 60, units: "ft" }, "self.seesSource": true }, do: [{ type: "use" }, { type: "penalty", formula: "@scale.bard.inspiration" }] }
  ] },
  "combat-inspiration": { combatInspiration: true },
  "font-of-inspiration": { regainOnShortRest: ["bardic-inspiration"] },
  "superior-inspiration": { regainOnInitiative: { item: "bardic-inspiration", upTo: 1 } }
});
