// 2014 rules. Features without a compatible override use their native item activities.
const onceOnOwnTurn = (condition, formula, damageType) => ({
  on: "preDamageRoll", oncePerTurn: true,
  if: { "activity.isAttack": true, "activity.isWeapon": true, "source.onOwnTurn": true, ...condition },
  do: [{ type: "damage", formula, damageType }]
});

export const BARBARIAN = Object.freeze({
  "fast-movement": { effectWhile: { Ln2upWfCALSwthX1: { if: { notArmor: ["heavy"] } } } },
  "rage": { rage: { effect: "G5XZTi4zYTFiHVll" } },
  "retaliation": { triggers: [{ on: "isDamaged", if: { "target.within": { distance: 5, units: "ft" } }, do: [{ type: "use", target: "source", weapon: true }] }] },
  "persistent-rage": { persistentRage: true },
  "reckless-attack": { reckless: true },
  "instinctive-pounce": { movesAfter: { item: "rage", disengage: false } },
  "indomitable-might": { scoreFloor: ["str"] },
  "mindless-rage": { duringRage: { enable: ["Y9LOXK6Q4vot2cxi"] } },
  "fanatical-focus": { rollBonus: { on: ["save"], reroll: { bonus: "0", during: "rage" } } },
  "relentless-rage": { relentless: { activity: "dnd5eactivity100" } },
  "divine-fury": { triggers: [onceOnOwnTurn({ "source.hasEffect": "rage" }, "1d6 + floor(@classes.barbarian.levels / 2)", ["radiant", "necrotic"])] }
});
