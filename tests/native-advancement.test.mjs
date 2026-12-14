import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";

const handlers = new Map();
vi.mock("../module/scripts/runtime/router.mjs", () => ({
  route(hook, handler) { handlers.set(hook, [...(handlers.get(hook) ?? []), handler]); }
}));
let dataFixPlanOf, boostedAbilityOf, allChecks;
beforeAll(async () => {
  vi.stubGlobal("game", { settings: { register() {}, get: () => undefined }, modules: new Map(),
    i18n: { localize: k => k, format: k => k, lang: "en" } });
  vi.stubGlobal("foundry", { utils: { hasProperty: (value, path) => path.split(".").reduce((v, key) => v?.[key], value) !== undefined } });
  const { registerContent } = await import("../module/scripts/runtime/content/content.mjs");
  const { registerHpMoments } = await import("../module/scripts/runtime/health/hp-moments.mjs");
  ({ dataFixPlanOf } = await import("../module/scripts/adapter/content/data-fixes.mjs"));
  ({ boostedAbilityOf } = await import("../module/scripts/adapter/characters/effect-while.mjs"));
  ({ allChecks } = await import("../module/scripts/runtime/diagnostic/checks.mjs"));
  registerContent();
  registerHpMoments();
}, 60000);
afterAll(() => vi.unstubAllGlobals());

describe("2014 native class advancement", () => {
  it.each([["class", "fighter"], ["subclass", "champion"], ["feat", "ability-score-improvement"]])(
    "leaves %s choices and their granted item links to dnd5e", (type, identifier) => {
      const advancement = {
        choice: { type: "ItemChoice", level: 3, configuration: { choices: { 3: { count: 1 } } },
          value: { added: { 3: { chosenItem: "Compendium.dnd5e.classfeatures.Item.chosenFeature" } } } },
        asi: { type: "AbilityScoreImprovement", level: 4, value: { assignments: { str: 2 } } },
        skill: { type: "Trait", level: 1, value: { chosen: ["skills:ath", "skills:prc"] } },
        hp: { type: "HitPoints", value: { 1: "max", 2: 7, 3: "avg", 4: 9 } }
      };
      const data = { type, name: identifier, flags: { dnd5e: { advancementOrigin: "classId.choice" } },
        system: { identifier, source: { rules: "2014" }, levels: 4, advancement } };
      const original = structuredClone(data);
      const item = { ...data, documentName: "Item", _source: data, toObject: () => structuredClone(data),
        system: { ...data.system, advancement: Object.values(advancement) } };
      const changes = { system: { levels: 4, advancement }, flags: data.flags };
      const expectedChanges = structuredClone(changes);
      for ( const [hook, payload] of [["preCreateItem", data], ["preUpdateItem", changes]] ) {
        expect(handlers.get(hook)?.length).toBeGreaterThan(0);
        for ( const fn of handlers.get(hook) ) expect(fn(item, payload, { isAdvancement: true })).not.toBe(false);
      }
      expect(boostedAbilityOf(item)).toBe("str");
      expect(dataFixPlanOf(item)).toBeNull();
      expect(data).toEqual(original);
      expect(changes).toEqual(expectedChanges);
    });
  it("does not treat a level-up HP change as a combat damage event", () => {
    const actor = { getActiveTokens: vi.fn(() => []), system: { attributes: { hp: { value: 12, max: 28 } } } };
    const options = { dnd5e: { hp: { value: 12, max: 20 } } };
    for ( const fn of handlers.get("updateActor") ) fn(actor, { system: actor.system }, { ...options, isAdvancement: true });
    expect(actor.getActiveTokens).not.toHaveBeenCalled();
    for ( const fn of handlers.get("updateActor") ) fn(actor, { system: actor.system }, options);
    expect(actor.getActiveTokens).toHaveBeenCalledOnce();
  });
  it("does not offer revised handbook replacements for legacy subclasses or granted features", () => {
    const ids = allChecks().map(c => c.id);
    expect(ids).toContain("modify-item");
    for ( const id of ["phb3-subclasses", "phb3-items", "phb-effects"] ) expect(ids).not.toContain(id);
  });
});
