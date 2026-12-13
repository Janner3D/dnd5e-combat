import { describe, it, expect } from "vitest";
import { validateEntry, METAMAGIC_KINDS } from "../module/scripts/core/content/content.mjs";
import { CONTENT } from "../module/scripts/content/index.mjs";

describe("§32 Ensorceleur : schéma et contenu", () => {
  it("la clé metamagic", () => {
    expect(validateEntry({ metamagic: { activity: "leFbHb9SZwDix2TU", kind: "quickened" } })).toEqual([]);
    expect(validateEntry({ metamagic: { activity: "leFbHb9SZwDix2TU", kind: "empowered" } }))
      .toEqual([`metamagic: { activity, kind: ${METAMAGIC_KINDS.join(" | ")} }`]);
  });
  it("les options de Métamagie livrées", () => {
    expect(["quickened-spell", "distant-spell", "subtle-spell"].map(id => CONTENT[id].metamagic.kind))
      .toEqual(["quickened", "distant", "subtle"]);
  });
  it("Sorcellerie innée, Affinité élémentaire, Défenses psychiques", () => {
    expect(CONTENT["innate-sorcery"]?.triggers).toBeUndefined();
    expect(CONTENT["elemental-affinity"].triggers.map(t => t.if["source.resists"])).toEqual(["acid", "cold", "fire", "lightning", "poison"]);
    expect(CONTENT["psychic-defenses"].saveAdvantage).toEqual(["charmed", "frightened"]);
  });
});

import { canTwin, twinCost } from "../module/scripts/core/characters/legacy.mjs";

it("2014 Twinned Spell adds one creature at the actual spell level", () => {
  const one = { range: "ft", count: 1, affects: "creature" };
  expect(CONTENT["twinned-spell"].metamagic.kind).toBe("twinned");
  expect(canTwin(one)).toBe(true);
  for ( const bad of [{ range: "self" }, { count: 2 }, { area: true }, { affects: "object" }, { projectiles: true }] ) {
    expect(canTwin({ ...one, ...bad })).toBe(false);
  }
  expect([0, 1, 3, 9].map(twinCost)).toEqual([1, 1, 3, 9]);
});
