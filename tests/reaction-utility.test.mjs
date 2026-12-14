import { afterEach, describe, expect, it, vi } from "vitest";
import { resistRangedWeapon } from "../module/scripts/adapter/damage/defenses.mjs";
import { handleReactionQuery } from "../module/scripts/adapter/engine/reactions.mjs";

afterEach(() => vi.unstubAllGlobals());

function setup({ type="utility", formula="1d10 + @prof", rolls=[{ total: 11 }] }={}) {
  const actor = { uuid: "Actor.owner" };
  const raw = Object.freeze({ message: Object.freeze({ id: "usage" }), rolls: [{ total: 99 }] });
  const activity = { actor, item: { type: "feat" }, type, roll: { formula }, use: vi.fn(async () => raw),
    rollFormula: vi.fn(async () => rolls) };
  const attacker = vi.fn(), victim = vi.fn();
  const docs = { [actor.uuid]: actor, activity, attacker: { object: { setTarget: attacker } }, victim: { object: { setTarget: victim } } };
  vi.stubGlobal("fromUuid", async uuid => docs[uuid]);
  const contents = [];
  vi.stubGlobal("game", { i18n: { localize: key => key }, messages: { contents } });
  const option = { name: "Guard", activity: "activity", reduce: true, targetTarget: true };
  const run = (overrides={}) => handleReactionQuery({ actor: actor.uuid, auto: true, target: "attacker", victim: "victim",
    options: [{ ...option, ...overrides }, { ...option, targetTarget: false, targetSource: true }] });
  return { run, activity, attacker, victim, contents };
}

describe("utility reaction reductions", () => {
  it("pays once, uses the actual formula dice without prompting, and never waits for a damage card", async () => {
    const { run, activity } = setup();
    const result = await run();
    expect(result).toMatchObject({ reduce: 11, message: "usage", used: "activity" });
    expect(activity.use).toHaveBeenCalledTimes(1);
    const [usage, dialog, message] = activity.use.mock.calls[0];
    expect(usage.subsequentActions).toBe(false);
    expect(dialog.configure).toBe(false);
    expect(message.data.flags["dnd5e-combat"]).toMatchObject({ reduceOnly: true, reaction: true });
    expect(activity.rollFormula).toHaveBeenCalledExactlyOnceWith({}, { configure: false }, { data: { system: { origin: "usage" } } });
  }, 1000);

  it("routes the selected protection to the victim and preserves the selected hit resistance", async () => {
    const { run, attacker, victim } = setup();
    expect((await run({ resistHit: true })).resistHit).toBe(true);
    expect(victim).toHaveBeenCalledExactlyOnceWith(true, { releaseOthers: true });
    expect(attacker).not.toHaveBeenCalled();
    expect((await run({ targetTarget: false, targetSource: true })).resistHit).toBe(false);
    expect(attacker).toHaveBeenCalledTimes(1);
  });

  it("does not spend a use with no formula, and does not roll for cancelled or ordinary uses", async () => {
    const { run, activity } = setup({ formula: " " });
    expect(await run()).toBeNull();
    expect(activity.use).not.toHaveBeenCalled();
    activity.roll.formula = "5";
    activity.use.mockResolvedValueOnce(null);
    expect(await run()).toBeNull();
    expect((await run({ reduce: false })).reduce).toBe(0);
    expect(activity.rollFormula).not.toHaveBeenCalled();
  });

  it.each([[], [{ total: 0 }], [{ total: -3 }]])("never retries zero or cancelled formula rolls %#", async (...values) => {
    const { run, activity } = setup({ rolls: values });
    expect((await run()).reduce).toBe(0);
    expect(activity.rollFormula).toHaveBeenCalledTimes(1);
  }, 1000);

  it("keeps the existing damage/healing card path", async () => {
    const { run, activity, contents } = setup({ type: "heal" });
    contents.push({ type: "healing", _source: { system: { origin: "usage" } }, rolls: [{ total: 7 }] });
    expect((await run()).reduce).toBe(7);
    expect(activity.rollFormula).not.toHaveBeenCalled();
    expect(activity.use.mock.calls[0][0].subsequentActions).toBeUndefined();
  }, 1000);
});

it("single-hit resistance respects typed immunity, resistance and bypass", () => {
  const actor = { system: { traits: { dr: { value: ["cold"] }, di: { value: ["acid"] } } } };
  const raw = ["cold", "acid", "fire", "slashing"].map(type => ({ type, value: 11 }));
  const result = resistRangedWeapon(actor, raw, { resistHit: true, ignoreResistance: ["fire"] });
  expect(result.damages.map(d => d.value)).toEqual([11, 11, 11, 5]);
  expect(raw.every(d => d.value === 11)).toBe(true);
});
