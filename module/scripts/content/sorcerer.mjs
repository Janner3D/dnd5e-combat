// 2014 rules. Features without a compatible override use their native item activities.
const meta = (activity, kind) => ({ metamagic: { activity, kind } });

const affinity = type => ({ on: "preDamageRoll", oncePerCast: true, if: { "activity.isSpell": true, "activity.dealsType": type, "source.resists": type,
    not: { "source.hasFeature": `elemental-affinity-${type}` } },
  do: [{ type: "damage", formula: "@abilities.cha.mod", damageType: type }] });

const AFFINITY_TYPES = ["acid", "cold", "fire", "lightning", "poison"];

const TRANSMUTABLE = ["acid", "cold", "fire", "lightning", "poison", "thunder"];

export const SORCERER = Object.freeze({
  "twinned-spell": meta("WsG9JmGU7gRGiTRq", "twinned"),
  "empowered-spell": { spellDamageRerolls: { activity: "NkEwJOEFigqsdbZy", count: "max(1, @abilities.cha.mod)" } },
  "revelation-in-flesh": { effectChanges: { CxuVthyUWdT2ARMn: [{ key: "system.attributes.movement.fly", type: "upgrade", value: "@walk", replace: true }] } },
  "bastion-of-law": { ranges: { DucJ5vspZD8Yv0gi: { value: 30, units: "ft" } } },
  "quickened-spell": meta("leFbHb9SZwDix2TU", "quickened"),
  "distant-spell": meta("WMoNZCe0IyHlRLM4", "distant"),
  "subtle-spell": meta("9jWUnfRzs0TqKWC2", "subtle"),
  "clockwork-cavalcade": { pickTargets: { activities: ["hcsPW0N4FkiDoaIy", "gVIgwimuEujzofWA"], radius: 30, units: "ft", self: true, check: "allies" },
    healPool: { activities: ["hcsPW0N4FkiDoaIy", "gVIgwimuEujzofWA"], choose: true } },
  "seeking-spell": { rollBonus: { activity: "vudKvHh2PbAiDXSE", on: ["attack"], reroll: {}, spellAttack: true } },
  "transmuted-spell": { spellDamageTypes: { types: TRANSMUTABLE, from: TRANSMUTABLE, cost: "FT1V43gRA47fCA51" } },
  "elemental-affinity": { triggers: AFFINITY_TYPES.map(affinity) },
  ...Object.fromEntries(AFFINITY_TYPES.map(type => [`elemental-affinity-${type}`, { oncePerCastRules: true }])),
  "psychic-defenses": { saveAdvantage: ["charmed", "frightened"] }
});
