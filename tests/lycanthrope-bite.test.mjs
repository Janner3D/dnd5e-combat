import { describe, it, expect } from "vitest";
import { validateEntry } from "../module/scripts/core/content/content.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";
import { SOURCE_IDENTIFIERS } from "../module/scripts/content/sources.mjs";

/** A lycanthrope's curse only targets a Humanoid, and a successful save makes the target immune for 24 hours. */
describe("Lycanthropes — the curse: a Humanoid, and 24 hours of immunity after a successful save", () => {
  const BITES = { mmWerebear000000: "werebear", mmWererat0000000: "wererat", mmWeretiger00000: "weretiger",
    mmWerewolf000000: "werewolf" };
  const facts = { "target.creatureType": () => true, "target.hasMark": () => true };

  it("la Morsure de chaque lycanthrope a son identifiant propre, hors de « bite »", () => {
    for ( const [actor, kind] of Object.entries(BITES) ) {
      expect(SOURCE_IDENTIFIERS[`${actor}.mmBite0000000000`], actor).toBe(`mm-${kind}-bite`);
    }
    expect(SOURCE_IDENTIFIERS["mmWereboar000000.mmGore0000000000"]).toBe("mm-wereboar-gore");
  });

  it("2014 bites have no immunity period on a successful save", () => {
    const ids = [...Object.values(BITES).map(k => `mm-${k}-bite`), "mm-wereboar-gore"];
    for ( const id of ids ) {
      const entry = CONTENT[id];
      expect(entry.effectsIf).toEqual({ "target.creatureType": "humanoid" });
      expect(entry.triggers).toBeUndefined();
      expect(validateEntry(entry, { facts })).toEqual([]);
    }
  });

  it("elle ne porte pas le drain de l'identifiant « bite » (aucun lycanthrope ne réduit le maximum de points de vie)", () => {
    expect(CONTENT.bite?.drain).toBe(true);
    for ( const kind of Object.values(BITES) ) expect(CONTENT[`mm-${kind}-bite`].drain).toBeUndefined();
  });
});
