# DAS Legacy Core 0.303.1

Development build derived from Darshyne Core 5db40ce5. This fork targets the 2014 fifth-edition rules, including compatible later supplements. It has no campaign-specific dependencies. The module ID remains `dnd5e-combat` for API compatibility. Do not install both versions together.

## Installation and scope

1. Back up your test world. Use Foundry V14 with dnd5e 6.x, Legacy rules and the system's exhaustion automation. Disable Midi-QOL in this separate test world.
2. Put the folder containing `module.json` at `Data/modules/dnd5e-combat`. Reload Foundry and enable Core. In Modern mode Core stays inactive and displays a GM warning.
3. Use 2014 items, actors, spell activities, class advancements and compendiums. Existing revised sheets retain their own costs, dice, target data and effects. An explicit 2024 source marker suppresses the normal Core content lookup. This does not migrate documents or prevent dnd5e from running their native activities.
4. For full coverage select the highest automation level. Review homebrew, world overrides and other modules separately. Companion modules are outside this build.

## Rule review

| Area | Legacy behavior | Checks to run in a disposable world |
| --- | --- | --- |
| Combat | The GM marks surprise. It restricts movement, actions and reactions through the first turn. Hiding uses Stealth against Perception. | Roll initiative with one surprised and one normal combatant. Check the reaction window before and after the first turn. Test a Stealth total below 15 against low and high passive Perception. |
| Attacks | Grapple, escape and shove use contested checks, with size limits and special escape DCs. Heavy uses size. Two-weapon fighting uses distinct eligible melee weapons. Mastery choices are disabled. | Check ties, a larger foe, Extra Attack, throwing a light weapon and a shield without proficiency. Verify a melee knockout is stable and unconscious at 0 HP. |
| Feats | Sharpshooter and Great Weapon Master offer an attack penalty for extra damage. Sentinel, Polearm Master, Spell Sniper and Crossbow Expert use legacy conditions. | Try normal, critical, declined and cancelled attacks, multi-targeting, opportunity attacks and one adjacent ranged spell attack. Check that the damage bonus only applies once. |
| Casting | Bonus-action spell restrictions, reaction exceptions, slot use, Counterspell, Slow and Ready. Sleep uses an HP pool. Witch Bolt checks the initial hit and uses 30 feet. Selected areas use entry and turn-start triggers. | Reverse the order of two casts, then try Action Surge. Test opposed Counterspell levels, Sleep immunities and a missed Witch Bolt. Move a zone over a stationary token. |
| Characters | Includes Divine Smite, Wild Shape overflow, Rage, Stunning Strike, Assassinate, Twinned Spell, Aura of Warding, Peerless Skill and Survivor changes. | Check slot and resource consumption, owner prompts, effect expiry, reversion with excess damage, and different item sources. |
| Data | The legacy SRD summon source is preserved. Legacy spell packs have priority. Revised handbook upgrade tools are excluded. | Verify actual summon profiles, document links, and imports on a copy. Never run the migration tools on production as a test. |

## Boundaries

- No exhaustive class, race, feat, item or monster conversion is claimed. Some incompatible automation was removed. Native 2014 activities or GM adjudication are required where no legacy handler exists. Imported item IDs, untranslated names and missing activities may affect matching.
- Spend Inspiration manually before rolling with advantage. Heroic rerolls are disabled. Some smite spells, Frenzy, special attack modes, noncreature targets, maximum damage against plants, and the separate Sleet Storm concentration check may need manual handling.
- Conjure spells require summon profiles. Group initiative and hostility after loss of concentration can require GM action. Sentinel may stop a long path at its origin. Verify Twinned Spell targeting and point pools on the actual character.
- Revised-format parsers, historical release notes, inactive code and upstream extension fixtures remain for compatibility. Some upstream text still references revised data. New labels may fall back to English. Regenerated references describe the API and do not certify rules parity.
- The automated suite includes generic engine tests, mock Foundry hooks, and tests of optional or historical data. `tests/fixtures/revised-examples.mjs` is test-only. Those checks do not measure legacy coverage. Run the live scenarios above before adoption.

## Verification

Run `npm ci`, `npm run packs`, `npm run reference`, `npm test`, `npm run lint` and `git diff --check`. The module has been exercised offline. No live multiplayer acceptance or migration has been performed.

Rules reference: [2014 Basic Rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014), especially [Combat](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/combat), [Using Ability Scores](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/using-ability-scores) and [Conditions](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/appendix-a-conditions).
