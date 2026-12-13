// 2014 Peerless Skill spends a die for an ability check, regardless of the outcome.
import { describe, it, expect } from "vitest";
import { validateEntry } from "../module/scripts/core/content/content.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";

describe("Talent hors pair", () => {
  it("un dé payé par l'activité de l'item, sur un test uniquement", () => {
    const rule = CONTENT["peerless-skill"].rollBonus;
    expect(rule).toEqual({ activity: "dnd5eactivity000", on: ["check"] });
    expect(validateEntry(CONTENT["peerless-skill"])).toEqual([]);
  });
  it("pas sur une sauvegarde : le texte ne nomme que le test de caractéristique", () => {
    expect(CONTENT["peerless-skill"].rollBonus.on).not.toContain("save");
  });
});

describe("formulaShown — la formule montrée au joueur", () => {
  it("une référence que les données donnent est remplacée ; les autres restent", async () => {
    const { formulaShown } = await import("../module/scripts/core/rolls/formula-text.mjs");
    const die = { toString: () => "1d10" };
    expect(formulaShown("@scale.bard.inspiration", { scale: { bard: { inspiration: die } } })).toBe("1d10");
    expect(formulaShown("1d4 + @abilities.cha.mod", { abilities: { cha: { mod: 3 } } })).toBe("1d4 + 3");
    expect(formulaShown("@scale.bard.inspiration", {})).toBe("@scale.bard.inspiration");
    expect(formulaShown("@scale.bard", { scale: { bard: {} } })).toBe("@scale.bard");
    expect(formulaShown("1d10", null)).toBe("1d10");
  });
  it("a parenthesised plain number is shown bare (Ring of Dedicated Focus)", async () => {
    const { formulaShown } = await import("../module/scripts/core/rolls/formula-text.mjs");
    expect(formulaShown("(@n)d(@f)", { n: 1, f: 6 })).toBe("1d6");
    expect(formulaShown("(1 + @n)d6", { n: 1 })).toBe("(1 + 1)d6");
  });
});
