import { describe, it, expect } from "vitest";
import { DRUID } from "../module/scripts/content/druid.mjs";
import { divineSmiteDice, rerollWeaponOnesAndTwos, beastOverflow, assassinCritical, mindlessChanges } from "../module/scripts/core/characters/legacy.mjs";

describe("2014 class mechanics", () => {
  it("retains Land recovery without revised Sea and Moon features", () => {
    expect(DRUID["natural-recovery"].slotRecovery.maxLevel).toBe(5);
    for ( const id of ["lunar-form", "moonlight-step", "wrath-of-the-sea"] ) expect(DRUID[id]).toBeUndefined();
  });
  it("caps Divine Smite at five dice, plus one against fiends and undead", () => {
    expect([1, 3, 4, 5, 9].map(level => divineSmiteDice(level))).toEqual(["2d8", "4d8", "5d8", "5d8", "5d8"]);
    expect(divineSmiteDice(5, true)).toBe("6d8");
  });
  it("rerolls weapon ones and twos only once", () => {
    expect(rerollWeaponOnesAndTwos("2d6 + 1d8 + 4")).toBe("2d6r<3 + 1d8r<3 + 4");
    expect(rerollWeaponOnesAndTwos("1d8r<3")).toBe("1d8r<3");
  });
});

it("uses excess damage after wards, temporary HP and beast HP", () => {
  expect(beastOverflow({ hp: 7, temp: 3, amount: 20, absorbed: 4 })).toBe(6);
  expect(beastOverflow({ hp: 7, amount: 7 })).toBe(0);
  expect(beastOverflow({ hp: 7, amount: -10 })).toBe(0);
});
it("resolves Assassinate only against surprised targets, at any distance", () => {
  const actor = { items: [{ system: { identifier: "assassinate" } }] };
  expect(assassinCritical(["surprised"], actor)).toBe(true);
  expect(assassinCritical([], actor)).toBe(false);
  expect(assassinCritical(["surprised"], {})).toBe(false);
});

it("suspends Mindless Rage conditions without permanently curing them", () => {
  const effect = { id: "charm", statuses: ["charmed"] };
  const disabled = { ...effect, id: "old", disabled: true };
  const mixed = { ...effect, id: "mixed", statuses: ["frightened", "prone"] };
  expect(mindlessChanges([effect, disabled, mixed], true, "das")).toEqual([
    { _id: "charm", disabled: true, "flags.das.mindlessSuspended": true }
  ]);
  const suspended = { ...effect, disabled: true, flags: { das: { mindlessSuspended: true } } };
  expect(mindlessChanges([suspended, disabled], false, "das")[0].disabled).toBe(false);
  expect(mindlessChanges([{ ...suspended, duration: { expired: true } }], false, "das")[0].disabled).toBe(true);
});
