/** 2014 Hurl Through Hell uses the item's rest charge, without a saving throw. */
import { hurlDamage } from "../module/scripts/core/characters/legacy.mjs";
import { describe, it, expect } from "vitest";
import { validateEntry } from "../module/scripts/core/content/content.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";
import { effectEndsNow } from "../module/scripts/core/effects/effect-ends.mjs";

describe("Projection à travers l'enfer", () => {
  const entry = CONTENT["hurl-through-hell"];
  it("no save, creature returns on the following turn", () => {
    expect(entry.hitRider).toEqual({ effect: "dasHurlThrough14" });
    expect(entry.banishes).toEqual([entry.hitRider.effect]);
    expect(hurlDamage("fiend")).toBeNull();
    expect(hurlDamage("humanoid")).toBe("10d10");
    expect(validateEntry(entry)).toEqual([]);
  });
  it("Neutralisé cesse à la fin du prochain tour de l'Occultiste, pas à la fin du tour du coup", () => {
    // L'effet posé vient du pack d'effets commun (`uuid` dans l'activité) : la règle le suit par son état.
    const when = entry.effectEnds[entry.hitRider.effect];
    expect(when).toBe("casterTurnEnd");
    expect(effectEndsNow(when, { casterEnded: true, placedInEnded: true })).toBe(false);
    expect(effectEndsNow(when, { casterEnded: true, placedInEnded: false })).toBe(true);
  });
});
