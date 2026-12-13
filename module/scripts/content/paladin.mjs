// 2014 rules. Features without a compatible override use their native item activities.
const auraImmunity = status => ({ includeSelf: true, affects: "ally", radiusFormula: "@scale.paladin.aura", radius: 10, units: "ft",
  changes: [{ key: "system.traits.ci.value", value: status, type: "add" }] });

const LAY_ON_HANDS = ["gXZh9aGHcywV9huC", "K6UeXQwTyDHWvis8"];

export const PALADIN = Object.freeze({
  "inspiring-smite": { pickTargets: { activities: ["oBkPCmC2KsH2WUJp"], radius: 30, units: "ft", self: true, check: "allies" },
    healPool: { activities: ["oBkPCmC2KsH2WUJp"], temp: true } },
  "lay-on-hands": { ranges: Object.fromEntries(LAY_ON_HANDS.map(id => [id, { value: 5, units: "ft" }])), cures: ["poisoned"], curesOn: "K6UeXQwTyDHWvis8" },
  "elder-champion": { ranges: { qRy5KFVY3qomQlp5: { units: "self" } } },
  "holy-nimbus": { ranges: { k6gGbWQBoLTgqbSG: { units: "self" } } },
  "divine-smite": { smite: { damage: "dnd5eactivity000" } },
  "aura-of-alacrity": { aura: { includeSelf: true, affects: "ally", radiusFormula: "@scale.paladin.aura", radius: 10, units: "ft",
    changes: [{ key: "system.attributes.movement.walk", value: "10", type: "add" }] } },
  "aura-of-warding": { aura: { includeSelf: true, affects: "ally", radiusFormula: "@scale.paladin.aura", radius: 10, units: "ft",
    changes: [{ key: "flags.dnd5e-combat.warding", value: "1", type: "override" }] } },
  "aura-of-courage": { aura: auraImmunity("frightened") },
  "aura-of-devotion": { aura: auraImmunity("charmed") },
  "soul-of-vengeance": { triggers: [{ on: "enemyAttacked", if: { "source.hasEffectFromTarget": "vow-of-enmity", "target.within": { distance: 5, units: "ft" } },
    do: [{ type: "use", target: "source", weapon: true }] }] },
  "vow-of-enmity": { triggers: [{ on: "preAttackRoll", via: "effect", if: { "target.hasEffectFrom": "vow-of-enmity" }, do: [{ type: "advantage" }] }] },
  "avenging-angel": {
    emanation: { on: "turnStart", affects: "enemy", activity: "UV3wzKmXpqDjWDAy", radiusFormula: "@scale.paladin.aura", radius: 10, units: "ft", whileActive: true },
    triggers: [
      { on: "isDamaged", via: "effect", fromEffect: "ucmM8P37dhbuz8eK", do: [{ type: "remove" }] },
      { on: "preAttackRoll", via: "effect", fromEffect: "ucmM8P37dhbuz8eK", if: { "target.hasEffect": "avenging-angel" }, do: [{ type: "advantage" }] },
      // §438 : Manuel 3.0.0 — l'aura pose l'Effrayé commun du compendium `dnd5e.effects` (`OpCz3oGBfDZfxAlt`), pas un effet de l'item.
      { on: "isDamaged", via: "effect", fromEffect: "OpCz3oGBfDZfxAlt", do: [{ type: "remove" }] },
      { on: "preAttackRoll", via: "effect", fromEffect: "OpCz3oGBfDZfxAlt", if: { "target.hasEffect": "avenging-angel" }, do: [{ type: "advantage" }] }
    ]
  }
});
