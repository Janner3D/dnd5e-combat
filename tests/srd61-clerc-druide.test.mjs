import { describe, it, expect } from "vitest";
import { validateEntry } from "../module/scripts/core/content/content.mjs";
import { SHIPPED } from "../module/scripts/content/index.mjs";

/**
 * §431 : le SRD de dnd5e 6.1 renomme les options d'Impacts bénis (Clerc) et de Fureur élémentaire (Druide) — les deux Incantations
 * puissantes s'appellent `potent-spellcasting` — et déplace l'activité de Calcination des morts-vivants sur le Conduit divin. Les
 * anciennes fiches (Manuel premium, SRD 6.0) gardent les anciens identifiants : les deux formes comptent.
 */

/** Un acteur de test : ses classes et ses items (identifiant, classe d'origine, activités). */
const actorWith = (classes, items) => {
  const actor = { classes: Object.fromEntries(classes.map(c => [c, { identifier: c }])) };
  actor.items = items.map(({ id, cls=null, requirements="", activities=[] }) => {
    const acts = new Map(activities.map(a => [a, { id: a }]));
    const item = { name: id, actor, system: { identifier: id, classIdentifier: cls ?? undefined, requirements, activities: acts } };
    for ( const a of acts.values() ) { a.item = item; a.actor = actor; }
    return item;
  });
  return actor;
};

describe("§431 : la classe d'une aptitude au même identifiant (potent-spellcasting)", async () => {
  const { featureClassOf, hasClassFeature } = await import("../module/scripts/adapter/content/content.mjs");

  it("lit system.classIdentifier (6.1), puis l'item racine de l'avancement (6.0), puis requirements s'il nomme une classe de l'acteur", () => {
    expect(featureClassOf({ system: { classIdentifier: "druid" } })).toBe("druid");
    expect(featureClassOf({ system: { advancementRootItem: { type: "class", identifier: "cleric" } } })).toBe("cleric");
    expect(featureClassOf({ system: { advancementRootItem: { type: "subclass", system: { classIdentifier: "cleric" } } } })).toBe("cleric");
    expect(featureClassOf({ system: { requirements: "Druid" }, actor: { classes: { druid: {} } } })).toBe("druid");
    expect(featureClassOf({ system: { requirements: "Druide" }, actor: { classes: { druid: {} } } })).toBe(null);
  });

  it("l'option du Druide ne compte pas pour le Clerc, et l'inverse ; classe inconnue : celle de l'acteur", () => {
    const multi = actorWith(["cleric", "druid"], [{ id: "potent-spellcasting", cls: "druid" }]);
    expect(hasClassFeature(multi, "potent-spellcasting", "druid")).toBe(true);
    expect(hasClassFeature(multi, "potent-spellcasting", "cleric")).toBe(false);
    const loose = actorWith(["cleric"], [{ id: "potent-spellcasting" }]);
    expect(hasClassFeature(loose, "potent-spellcasting", "cleric")).toBe(true);
    expect(hasClassFeature(loose, "potent-spellcasting", "druid")).toBe(false);
    expect(hasClassFeature(actorWith(["druid"], [{ id: "elemental-fury-potent-spellcasting" }]),
      ["elemental-fury-potent-spellcasting", "potent-spellcasting"], "druid")).toBe(true);
  });

  it("§433 : un PNJ sans classe qui porte l'option — le texte `requirements` dit laquelle", () => {
    const npc = actorWith([], [{ id: "potent-spellcasting", requirements: "Druid" }]);
    expect(featureClassOf(npc.items[0])).toBe("druid");
    expect(hasClassFeature(npc, "potent-spellcasting", "druid")).toBe(true);
    expect(hasClassFeature(npc, "potent-spellcasting", "cleric")).toBe(false);
    // Un texte qui n'est pas un nom de classe seul (« Druid 7 », vide) ne dit rien.
    expect(featureClassOf(actorWith([], [{ id: "potent-spellcasting", requirements: "Circle of the Land" }]).items[0])).toBe(null);
    expect(hasClassFeature(actorWith([], [{ id: "potent-spellcasting" }]), "potent-spellcasting", "druid")).toBe(false);
  });
});

describe("2014 class options", () => {
  it("keeps legacy healing and does not apply revised class choices", () => {
    expect(validateEntry(SHIPPED["disciple-of-life"])).toEqual([]);
    expect(SHIPPED["disciple-of-life"].discipleOfLife).toBe(true);
    for ( const key of ["elemental-fury", "improved-elemental-fury", "sear-undead", "improved-blessed-strikes"] ) {
      expect(SHIPPED[key]?.triggers).toBeUndefined();
      expect(SHIPPED[key]?.cantripVitality).toBeUndefined();
    }
  });
});
