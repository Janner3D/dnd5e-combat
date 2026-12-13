import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { knownFormsMax, formRefusal, formMustEnd, beastLimits, concentrationSync } from "../module/scripts/core/characters/wildshape.mjs";
import { validateEntry } from "../module/scripts/core/content/content.mjs";

describe("formes connues", () => {
  it("no known form cap after level 2", () => {
    expect([1, 2, 3, 4, 7, 8, 20].map(knownFormsMax)).toEqual([0, Infinity, Infinity, Infinity, Infinity, Infinity, Infinity]);
  });
});

describe("forme permise par le profil", () => {
  const wolf = { cr: 0.25, type: "beast", fly: 0 };
  const owl = { cr: 0, type: "beast", fly: 60 };
  const bear = { cr: 1, type: "beast", fly: 0 };
  const imp = { cr: 1, type: "fiend", fly: 40 };
  const limits = { maxCr: 0.25, types: ["beast"], noMovement: ["fly"] };
  it("FP, type, vol", () => {
    expect(formRefusal(wolf, limits)).toBe(null);
    expect(formRefusal(bear, limits)).toBe("cr");
    expect(formRefusal(owl, limits)).toBe("fly");
    expect(formRefusal(imp, { ...limits, maxCr: 2 })).toBe("type");
  });
  it("sans limite de vol (niveau 8)", () => {
    expect(formRefusal(owl, { maxCr: 1, types: ["beast"], noMovement: [] })).toBe(null);
  });
});

describe("fin de la forme", () => {
  const incapacitating = ["incapacitated", "paralyzed", "stunned", "unconscious", "petrified"];
  it("0 PV ou Neutralisé", () => {
    expect(formMustEnd({ hp: 0, statuses: [] }, incapacitating)).toBe(true);
    expect(formMustEnd({ hp: 12, statuses: ["unconscious"] }, incapacitating)).toBe(true);
    expect(formMustEnd({ hp: 12, statuses: ["prone", "frightened"] }, incapacitating)).toBe(false);
  });
});

describe("durée d'une invocation (summon.lasts)", () => {
  it("valide, ou refusée", () => {
    expect(validateEntry({ summon: { initiative: "own", lasts: { value: "floor(@classes.druid.levels / 2)", units: "hour" } } })).toEqual([]);
    expect(validateEntry({ summon: { initiative: "own", lasts: { value: "", units: "hour" } } })).toEqual(["summon.lasts: { value, units }"]);
  });
});

describe("2014 Wild Shape", () => {
  it("enforces swimming and flight restrictions for both circles", () => {
    const shark = { cr: 0.25, type: "beast", swim: 40 };
    expect(formRefusal(shark, beastLimits(3, true))).toBe("swim");
    expect(formRefusal(shark, beastLimits(4))).toBe(null);
    expect(beastLimits(6, true).maxCr).toBe(2);
    expect(beastLimits(6).maxCr).toBe(0.5);
    expect(formMustEnd({ hp: 3, statuses: ["stunned"] })).toBe(false);
  });
});

describe("fenêtre des formes : le facteur de puissance", () => {
  // La fenêtre touche à Foundry, on ne l'importe pas ici : on lit sa source et les fichiers de langue.
  it("s'écrit dans la langue de la table, pas en dur", () => {
    const source = readFileSync(new URL("../module/scripts/ui/wildshape.mjs", import.meta.url), "utf8");
    expect(source).not.toMatch(/class="cr">\s*FP\b/);
    expect(source).toContain('loc("Forme.FP", { cr: crText(info.cr) })');
    const texts = ["en", "fr", "it", "pt-BR"].map(lang =>
      JSON.parse(readFileSync(new URL(`../module/lang/${lang}.json`, import.meta.url), "utf8"))["DND5ECOMBAT.Forme.FP"]);
    expect(texts).toEqual(["CR {cr}", "FP {cr}", "GS {cr}", "ND {cr}"]);
  });
});

describe("concentration across a Wild Shape (issue #370)", () => {
  it("held through the form: nothing to add or remove", () => {
    expect(concentrationSync(["a"], ["a"])).toEqual({ remove: [], add: [], keep: ["a"] });
  });
  it("ended in the form, another started in it: the old one goes, the new one comes", () => {
    expect(concentrationSync(["b"], ["a"])).toEqual({ remove: ["a"], add: ["b"], keep: [] });
  });
  it("ended in the form with nothing new; started in the form from nothing", () => {
    expect(concentrationSync([], ["a"])).toEqual({ remove: ["a"], add: [], keep: [] });
    expect(concentrationSync(["b"], [])).toEqual({ remove: [], add: ["b"], keep: [] });
    expect(concentrationSync()).toEqual({ remove: [], add: [], keep: [] });
  });
});
