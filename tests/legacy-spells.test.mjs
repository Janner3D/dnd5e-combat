import { it, expect } from "vitest";
import { sleepDice, sleepers } from "../module/scripts/core/spells/legacy-sleep.mjs";
import { movingAreaTriggersEntry } from "../module/scripts/core/areas/area.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";

it("Sleep counts current HP in ascending order, ignoring temporary HP, sides, immunity and sleeping creatures", () => {
  expect([1, 2, 9].map(sleepDice)).toEqual([5, 7, 21]);
  const a = { hp: 8, enemy: true }, b = { hp: 3, temp: 12 }, c = { hp: 8 };
  expect(sleepers([a, b, c, { hp: 1, immune: true }, { hp: 1, unconscious: true }], 11)).toEqual([b, a]);
  expect(sleepers([a, b, c], 10)).toEqual([b]);
  expect(CONTENT.sleep.triggers.map(t => t.on)).toEqual(["isDamaged"]);
  expect(CONTENT.sleep.actionEnds["status:unconscious"].verb).toBe("wake");
});

it("enter or start zones wait for creature entry or turn start", () => {
  expect(movingAreaTriggersEntry({ type: "spell" })).toBe(false);
  expect(movingAreaTriggersEntry({ type: "feat" })).toBe(true);
  for ( const id of ["moonbeam", "spirit-guardians", "cloudkill", "cloud-of-daggers", "blade-barrier", "black-tentacles", "web", "sleet-storm"] ) {
    expect(CONTENT[id].quietPose, id).toBe(true);
    expect(CONTENT[id].triggers.find(t => t.do.some(d => d.type === "replay")).on, id).toEqual(["enter", "turnStart"]);
  }
  expect(CONTENT["wall-of-fire"].triggers[0].on).toEqual(["enter", "turnEnd"]);
});

it("conjuration uses creatures with their own initiative rather than damaging zones", () => {
  for ( const kind of ["animals", "celestial", "minor-elementals", "woodland-beings", "elemental", "fey"] ) {
    const rule = CONTENT["conjure-" + kind];
    expect(rule.summon).toEqual({ initiative: "own", vanishesAtZero: true });
    expect(rule.triggers).toBeUndefined();
    expect(rule.movable).toBeUndefined();
  }
});
