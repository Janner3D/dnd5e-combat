// 2014 rules. Features without a compatible override use their native item activities.
export const ROGUE = Object.freeze({
  "psychic-veil": { breaksOn: ["attack", "damage", "forcesSave"] },
  "sneak-attack": { sneakAttack: true },
  "second-story-work": { jump: { useDex: true } },
  "cunning-action": { basicActions: { NtS3iThuWWwm8O62: "dash", AeCciDTvw3kS583a: "disengage", NiI5qEhg9TepZxMh: "hide" } },
  "steady-aim": {
    usageLimits: { VGVYnecMRcu0f5Sq: { unmoved: true } },
    holdsStill: true,
    trace: { activity: "VGVYnecMRcu0f5Sq", show: true },
    triggers: [
      { on: "preAttackRoll", via: "effect", if: { "source.hasEffect": "steady-aim" }, do: [{ type: "advantage" }, { type: "consume", side: "source" }] },
      // #351: "on the current turn" — the unused trace ends with the turn it was placed in.
      { on: "endOfTurn", via: "effect", do: [{ type: "remove", currentTurn: true }] }
    ]
  },
  "thiefs-reflexes": { extraFirstTurn: { minus: 10 } },
  "evasion": { evasion: true },
  "elusive": { elusive: true },
  "stroke-of-luck": { rollBonus: { activity: "y4PG8Ow1eNEle580", on: ["attack", "save", "check"], reroll: { sets: 20 } } },
  "assassinate": { triggers: [{ on: "preAttackRoll", if: { "target.hasNotActed": true }, do: [{ type: "advantage" }] }] }
});
