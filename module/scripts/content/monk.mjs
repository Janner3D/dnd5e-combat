// 2014 rules. Features without a compatible override use their native item activities.
export const MONK = Object.freeze({
  "unarmored-movement": { effectWhile: { OEYjH4cLYd0VPaKm: { if: { unarmored: true } } } },
  "slow-fall": { triggers: [{ on: "falls", do: [{ type: "use", activity: "cWpSb7kUmzdpFoc4" }, { type: "reduce" }] }] },
  "hand-of-healing": { ranges: { iDDZmeoYTIdWukLQ: { value: 5, units: "ft" }, ugC7uePiAZLSL55l: { value: 5, units: "ft" } },
    // §438 : Manuel 3.0.0 — la Main guérisseuse du Toucher du médecin est l'activité `ugC7uePiAZLSL55l` de cet item (niveau 6, quand le
    // Toucher du médecin arrive) ; l'item Toucher du médecin n'a plus d'activité.
    cures: ["blinded", "deafened", "paralyzed", "poisoned", "stunned"], curesOn: "ugC7uePiAZLSL55l" },
  "physicians-touch": { ranges: { stWL2fvcxsh0HFw2: { value: 5, units: "ft" } }, cures: ["blinded", "deafened", "paralyzed", "poisoned", "stunned"], curesOn: "stWL2fvcxsh0HFw2" },
  "hand-of-ultimate-mercy": { ranges: { XtgmW9115BzcLiFr: { value: 5, units: "ft" } }, curesAll: ["dead", "blinded", "deafened", "paralyzed", "poisoned", "stunned"] },
  "martial-arts": { martialArts: true },
  "stunning-strike": { stunningStrike: { activity: "Xto99a8Zt46VLwaR", focus: "ki" }, effectEnds: { "status:stunned": "casterTurnEnd", vofnieSTB0l8rpRg: "casterTurnEnd" } },
  "open-hand-technique": {
    openHand: { addle: "1jdSaWanuRrdkVs3", push: "XoaS0RtDCGAqrQsf", topple: "5Qgc0K3TfuonkPIG" },
    noOpportunityAttacks: true,
    effectEnds: { uQ474o5Wsv3sEAJK: "bearerTurnStart" },
    triggers: [{ on: "failedSave", if: { "activity.id": "XoaS0RtDCGAqrQsf" }, do: [{ type: "move", mode: "push", distance: 15, units: "ft" }] }]
  },
  "acrobatic-movement": { climbsOnTurn: true }
});
