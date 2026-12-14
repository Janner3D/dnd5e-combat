import { describe, it, expect, vi, afterEach } from "vitest";
import { smiteRuleOf, smiteOptions, smiteDamage, spendSmite, meleeWeaponHit, staggeringSmiteRoll } from "../module/scripts/adapter/characters/smite.mjs";

/** Une collection d'activités à la Foundry : get / find. */
const coll = list => ({ get: id => list.find(a => a.id === id), find: f => list.find(f) });
const dice = (n, d) => ({ parts: [{ number: n, denomination: d }] });

describe("règle d'un châtiment selon l'exemplaire du sort (§128)", () => {
  const rule = { damage: "M4KS57lcf4K6fUMU", effect: "A0tTvLeRetrC708K" };
  it("le sort du compendium : la règle telle quelle", () => {
    const item = { system: { activities: coll([{ id: "dnd5eactivity000", damage: dice(1, 6) }, { id: "M4KS57lcf4K6fUMU", damage: dice(1, 6) }]) } };
    expect(smiteRuleOf(item, rule)).toBe(rule);
  });
  it("la copie des pré-tirés (une sauvegarde qui porte les dés) : son activité, l'effet s'il y est", () => {
    const item = { system: { activities: coll([{ id: "dnd5eactivity000", damage: dice(1, 6) }]) },
      effects: { get: id => (id === "A0tTvLeRetrC708K" ? {} : undefined) } };
    expect(smiteRuleOf(item, rule)).toMatchObject({ damage: "dnd5eactivity000", effect: "A0tTvLeRetrC708K" });
  });
  it("aucune activité à dés : rien", () => {
    const item = { system: { activities: coll([{ id: "dnd5eactivity000", damage: { parts: [] } }]) }, effects: { get: () => undefined } };
    expect(smiteRuleOf(item, rule)).toBeNull();
  });
  it("la sauvegarde déclarée n'est pas prise pour les dégâts", () => {
    const item = { system: { activities: coll([{ id: "save1", damage: dice(2, 6) }]) }, effects: { get: () => undefined } };
    expect(smiteRuleOf(item, { damage: "absent", save: "save1" })).toBeNull();
  });
});

describe("2014 class features", () => {
  afterEach(() => vi.unstubAllGlobals());
  function character() {
    const actor = { type: "character", effects: [], items: [], system: { spells: { spell1: { value: 1 }, spell5: { value: 1 },
      pact: { level: 3, value: 1 } }, attributes: { exhaustion: 2 } }, update: vi.fn() };
    const c = { id: "self", actor, getFlag: () => ({ bonus: 0 }) };
    vi.stubGlobal("game", { settings: { get: () => null }, i18n: { format: key => key }, modules: new Map(),
      combat: { started: true, combatant: c, getCombatantsByActor: () => [c] } });
    return actor;
  }
  const feature = identifier => ({ type: "feat", system: { identifier }, flags: {}, name: identifier });
  it("offers ordinary and Pact slots with no bonus left, but never a free or ranged Divine Smite", async () => {
    const actor = character();
    actor.items.push(feature("divine-smite"));
    const options = smiteOptions(actor);
    expect(options.map(o => o.slot)).toEqual(["spell1", "spell5", "pact"]);
    expect(smiteOptions(actor, { ranged: true })).toEqual([]);
    const target = value => ({ actor: { system: { details: { type: { value } } } } });
    expect(smiteDamage(options[0], target("humanoid"))).toEqual({ formula: "2d8", type: "radiant" });
    expect(smiteDamage(options[1], target("undead")).formula).toBe("6d8");
    expect(smiteDamage(options[2], target("fiend")).formula).toBe("5d8");
    await spendSmite(actor, options[2]);
    expect(actor.update).toHaveBeenCalledWith({ "system.spells.pact.value": 0 });
    actor.system.spells.pact.value = 0;
    expect(await spendSmite(actor, options[2])).toBe(false);
    expect(actor.update).toHaveBeenCalledTimes(1);
    expect(meleeWeaponHit({ type: "attack", item: { type: "weapon" }, attack: { type: { value: "melee" } } }, "thrown")).toBe(false);
  });
  it("uses class advancement tiers and never stacks Extra Attack", async () => {
    const { attacksPerAction } = await import("../module/scripts/adapter/turn/turn.mjs");
    const actor = character();
    actor.classes = { fighter: { system: { levels: 4 } } };
    expect(attacksPerAction(actor)).toBe(1);
    actor.items.push(feature("extra-attack"), feature("extra-attack"));
    for ( const [level, attacks] of [[5, 2], [10, 2], [11, 3], [19, 3], [20, 4]] ) {
      actor.classes.fighter.system.levels = level;
      expect(attacksPerAction(actor)).toBe(attacks);
    }
  });
  it("Frenzy grants a later-turn melee bonus before or after the Attack action, then adds one exhaustion", async () => {
    const { frenzyAttackAvailable, frenzyEndUpdate, frenzyFeature } = await import("../module/scripts/adapter/characters/rage.mjs");
    const actor = character();
    const effect = { id: "G5XZTi4zYTFiHVll" };
    const state = { active: true, turn: "first" };
    actor.items.push(feature("frenzy"), { ...feature("rage"), effects: new Map([[effect.id, effect]]) });
    actor.effects = [effect];
    actor.getFlag = () => state;
    expect(frenzyFeature(actor)).toBe(actor.items[0]);
    const attack = { type: "attack", item: { type: "weapon" }, actor, attack: { type: { value: "melee" } } };
    const allowed = (turn, action, bonus=1, mode=null, own=true) => frenzyAttackAvailable(attack, { action, bonus }, own, mode, turn);
    expect(allowed("first", 1)).toBe(false);
    for ( const action of [0, 1] ) expect(allowed("next", action)).toBe(true);
    expect(allowed("next", 1, 0)).toBe(false);
    expect(allowed("next", 1, 1, "thrown")).toBe(false);
    expect(allowed("next", 1, 1, null, false)).toBe(false);
    attack.attack.type.classification = "spell";
    expect(allowed("next", 1)).toBe(false);
    attack.attack.type.classification = "weapon";
    actor.items[0].system.source = { rules: "2024" };
    expect(allowed("next", 1)).toBe(false);
    actor.items[0].system.source = { rules: "2014" };
    actor.effects = [];
    expect(allowed("next", 1)).toBe(false);
    expect(frenzyEndUpdate(actor)["system.attributes.exhaustion"]).toBe(3);
    state.active = false;
    expect(frenzyEndUpdate(actor)["system.attributes.exhaustion"]).toBeUndefined();
    actor.items[0].system.source = { rules: "2024" };
    expect(frenzyFeature(actor)).toBeUndefined();
  });
});

describe("2014 smite spell riders", () => {
  it("reserves the on-hit spell slot prompt for the Divine Smite feature", async () => {
    const { SHIPPED } = await import("../module/scripts/content/index.mjs");
    expect(Object.keys(SHIPPED).filter(id => SHIPPED[id].smite)).toEqual(["divine-smite"]);
    expect(SHIPPED["wrathful-smite"]).toEqual({ escapeCheck: { ability: "wis", dc: "@attributes.spell.dc" },
      actionEnds: { "status:frightened": { by: "bearer", roll: "check" } } });
    expect(SHIPPED["searing-smite"].triggers.map(t => t.do)).toEqual([[
      { type: "resave", ability: "con" }, { type: "damage", to: "bearer", formula: "1d6", damageType: "fire" }
    ]]);
  });
  it("penalizes only the failed-save bearer, with no stun or loss of concentration", async () => {
    const { SHIPPED } = await import("../module/scripts/content/index.mjs");
    const { blocksReactions } = await import("../module/scripts/adapter/engine/reactions.mjs");
    const rule = SHIPPED["staggering-smite"];
    const [step] = rule.triggers[0].do;
    expect(rule.triggers[0].on).toBe("failedSave");
    expect(step.type).toBe("mark");
    expect(rule.effectEnds["mark:" + step.mark]).toBe("bearerTurnEnd");
    const mark = { flags: { "dnd5e-combat": { mark: step.mark } } };
    const actor = { effects: [mark] };
    for ( const disabled of [false, true] ) {
      mark.disabled = disabled;
      expect(blocksReactions(mark)).toBe(!disabled);
      for ( const subject of [actor, { actor }] ) {
        const roll = {};
        staggeringSmiteRoll({ subject, rolls: [roll] });
        expect(!!roll.options?.disadvantage).toBe(!disabled);
      }
    }
  });
});
