import { afterEach, describe, expect, it, vi } from "vitest";
import { MODULE_ID } from "../module/scripts/constants.mjs";
import { powerFeatFor, twoWeaponEligible } from "../module/scripts/core/attack/legacy-weapons.mjs";
import { choosePowerAttack, powerDamage } from "../module/scripts/runtime/attack/power-attack.mjs";
import { timedWait } from "../module/scripts/adapter/table/dialogs.mjs";

vi.mock("../module/scripts/adapter/content/content.mjs", () => ({ identifierOf: item => item, contentOf: item => ({ withoutDas: item.disabled }) }));
vi.mock("../module/scripts/adapter/table/dialogs.mjs", () => ({ timedWait: vi.fn() }));
vi.mock("../module/scripts/runtime/router.mjs", () => ({ route: vi.fn() }));
vi.mock("../module/scripts/runtime/shared.mjs", () => ({ esc: s => s }));

const weapon = (category, properties=[], value="melee", classification="weapon", proficiencyMultiplier=1) => ({
  type: "attack", attack: { type: { value, classification } },
  item: { type: "weapon", system: { type: { value: category }, properties: new Set(properties), proficiencyMultiplier } },
  actor: { items: ["sharpshooter", "great-weapon-master"].map(id => ({ type: "feat", id, name: id })) },
  rollAttack: vi.fn()
});

it("ignores an opted-out or revised feat", () => {
  const subject = weapon("martialR", [], "ranged");
  subject.actor.items[0].disabled = true;
  expect(choosePowerAttack({ subject, rolls: [{}] }, {}, { data: {} })).toBe(true);
  expect(timedWait).not.toHaveBeenCalled();
});

afterEach(() => { vi.resetAllMocks(); vi.unstubAllGlobals(); });
describe("2014 power attack", () => {
  it("requires proficiency, weapon categories and correct attack mode", () => {
    expect(powerFeatFor(weapon("martialR", ["hvy"], "ranged"))).toBe("sharpshooter");
    expect(powerFeatFor(weapon("simpleR", ["thr"], "ranged"), "thrown")).toBe("sharpshooter");
    expect(powerFeatFor(weapon("martialM", ["hvy"]))).toBe("great-weapon-master");
    expect(powerFeatFor(weapon("martialM", ["hvy"]), "thrown")).toBeNull();
    expect(powerFeatFor(weapon("simpleM", ["thr"], "ranged"), "thrown")).toBeNull();
    expect(powerFeatFor(weapon("martialM", ["two"]))).toBeNull();
    expect(powerFeatFor(weapon("martialR", [], "ranged", "weapon", 0))).toBeNull();
    expect(powerFeatFor(weapon("natural", [], "ranged", "unarmed"))).toBeNull();
  });
  it.each(["normal", "power"])("preserves the attack and isolates each decision (%s)", async answer => {
    const subject = weapon("martialR", [], "ranged");
    const message = { data: { system: { origin: "card" } } };
    const dialog = { configure: false };
    const setProperty = vi.fn();
    vi.stubGlobal("foundry", { utils: { setProperty } });
    timedWait.mockResolvedValue(answer);
    const config = { subject, ammunition: "arrow", rolls: [{}] };
    expect(choosePowerAttack(config, dialog, message)).toBe(false);
    await Promise.resolve();
    expect(subject.rollAttack).toHaveBeenCalledWith(expect.objectContaining({ ammunition: "arrow" }), dialog, message);
    const resumed = { ...config, ...subject.rollAttack.mock.calls[0][0] };
    expect(choosePowerAttack(resumed, dialog, message)).toBe(true);
    expect(timedWait).toHaveBeenCalledTimes(1);
    expect(resumed.rolls[0].parts ?? []).toEqual(answer === "power" ? ["-5"] : []);
    expect(setProperty).toHaveBeenCalledTimes(answer === "power" ? 1 : 0);
    const rolls = [{ parts: ["1d6"] }, { base: true, parts: ["1d8"] }];
    powerDamage({ subject, rolls, isCritical: true, [MODULE_ID]: resumed[MODULE_ID] });
    expect(rolls[0].parts).toEqual(["1d6"]);
    expect(rolls[1].parts).toEqual(answer === "power" ? ["1d8", "10"] : ["1d8"]);
  });
  it("does not prompt without the feat", () => {
    const subject = weapon("martialM", ["hvy"]);
    subject.actor.items = [];
    const config = { subject, mastery: "vex", rolls: [{ options: { mastery: "vex" } }] };
    const dialog = { options: { masteryOptions: ["vex"] } };
    expect(choosePowerAttack(config, dialog, { data: {} })).toBe(true);
    expect(config.mastery).toBeUndefined();
    expect(config.rolls[0].options.mastery).toBeUndefined();
    expect(dialog.options.masteryOptions).toEqual([]);
    expect(timedWait).not.toHaveBeenCalled();
  });
  it("limits two-weapon attacks to one-handed melee weapons", () => {
    expect(twoWeaponEligible(weapon("simpleM", ["lgt"]), "thrown-offhand", false)).toBe(true);
    expect(twoWeaponEligible(weapon("simpleR", ["lgt"], "ranged"), "offhand", true)).toBe(false);
    expect(twoWeaponEligible(weapon("martialM", ["ver"]), "offhand", false)).toBe(false);
    expect(twoWeaponEligible(weapon("martialM", ["ver"]), "offhand", true)).toBe(true);
    expect(twoWeaponEligible(weapon("martialM", ["ver"]), "twoHanded", true)).toBe(false);
    expect(twoWeaponEligible(weapon("martialM", ["two"]), "offhand", true)).toBe(false);
  });
});
