# DAS Legacy Core 0.305.0

Public beta derived from Darshyne Core 5db40ce5. This fork targets the 2014 fifth-edition rules, including compatible later supplements. It has no campaign-specific dependencies. The module ID remains `dnd5e-combat` for API compatibility. Do not install both versions together.

## Shared object interactions

Core 0.305.0 tracks one free simple interaction per combatant turn. Install **Legacy Combat UI 0.45.0** to include numbered weapon-set switches and **Legacy Loot & Trade 0.29.0** to share the same allowance with pickups, simple levers and keys. Both modules are optional. Update Core first. While Loot 0.28 is active, Core suspends its interaction tracker and the GM sees an upgrade notice. When upgrading mid-turn, Core reads the old Loot payment if no current Core receipt exists.

- Deliberately opening or closing a door and unlocking it with a key can use the free interaction. Opening a door automatically along a movement path does not spend it.
- After the free interaction, Core checks for an available action, including a qualifying Haste action. With no eligible action left, a thief with Fast Hands can use an available bonus action.
- Loot’s action mode treats rummaging through a body or chest as an action from the start, once per source each turn. This is a module policy. The free interaction remains available.
- An observed switch between existing numbered sets counts as one gesture. Automatic equipment changes and temporary summons are excluded. Combat UI may combine rapid layout changes into one saved update. Direct native player door clicks need one selected, owned token in reach. These observers run after the change and can warn the GM if the cost is unavailable. They cannot reverse the change.

### Integrating other modules

Use `game.modules.get("dnd5e-combat").api.objectInteractions` for gestures your module owns. Do not call it again for an interaction already handled by Core, UI or Loot. Pass a token, TokenDocument or token UUID.

```js
const interactions = game.modules.get("dnd5e-combat").api.objectInteractions;
const quote = await interactions.preview(token);
if (quote?.ok) {
  const receipt = await interactions.spend(token);
  if (receipt?.ok) await performInteraction();
}
```

A preview reserves nothing. The active GM validates ownership and the current turn when processing the spend. A successful receipt has `cost` equal to `interaction`, `action`, `bonus` or `null` outside combat. A failed check returns an issue. A null response may mean a timeout, so check the state before retrying. A GM can call `await interactions.reset(token)` to restore only the free interaction.

For a GM-side transfer, use `withLock(token, async pay => { … })`. Inside the callback call `cost(token, { simple })`, check for an issue, and use the supplied `pay(token, { simple, turn: quote.turn })` once if the transfer succeeded. Use `simple: false` for tasks that require an action. Calling the public `spend` or `pay` from inside the same lock would wait on itself. See the [API reference](reference/API.md#apiobjectinteractions).

## Native character advancement

This is a compatibility requirement for Core and all DAS Legacy companions. Character creation and levelling must remain usable with every DAS module disabled.

- Leave the advancement manager, prompts, eligibility checks, choice validation and grant processing to dnd5e. Use the system's class, subclass and feat documents. Do not require a DAS character builder, progression pack or migration.
- Preserve native advancement definitions, selected values, item IDs and grant links. Respect ability increases, feats, proficiency and expertise choices, spells, hit points, class levels and multiclass decisions. Never auto-select a player's options or award an additional copy of a granted feature.
- Read the resulting documents for combat automation. A missing automation must never block a native choice. Treat explicitly requested document repairs separately from advancement.
- Core can add basic combat action items such as Dash and Dodge on load. These can remain after deactivation. They are independent of class advancement.

### Verification before changing advancement-sensitive code

Run `tests/native-advancement.test.mjs` and `tests/phb3-advancement-enchantments.test.mjs`. For changes affecting player choices, repeat the following comparison in a disposable world with a GM and player.

1. Use the native manager to build a player-owned legacy Fighter with Core disabled. Choose Athletics, Perception, Archery, average HP, Champion and two Dexterity increases of two points each. At Fighter 6 add Rogue 1, choosing Stealth and Expertise in Stealth and Perception.
2. Repeat with Core enabled on a second character. Compare the class and subclass advancement records, granted feature origins and derived values on both clients. Normalize generated embedded item IDs before comparing.
3. Disable Core, reload both clients, compare again and advance the second character to Fighter 7.

On 14 December 2026, Foundry 14.370 and dnd5e 6.1.2 with Core 0.304.0 produced matching records and ten grant links per build, 45 HP, Dexterity 14 and proficiency +3. After deactivation the second character gained Remarkable Athlete and reached 51 HP. The test used the native wizard with automatic grants enabled. It did not cover every elective feat, spell or third-party class.

## Installation and scope

1. Back up your test world. Use Foundry V14 with dnd5e 6.x, Legacy rules and the system's exhaustion automation. Disable Midi-QOL in this separate test world.
2. Use the [Legacy installation manifest](https://github.com/Janner3D/dnd5e-combat/releases/latest/download/module.json) in Foundry Setup or put the folder containing `module.json` at `Data/modules/dnd5e-combat`. Reload Foundry and enable Core. In Modern mode Core stays inactive and displays a GM warning.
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
- Spend Inspiration manually before rolling with advantage. Heroic rerolls are disabled. Check item activities for initial smite delivery. The GM adjudicates object damage, noncreature plants, whether a creature is inorganic for Shatter and unusual attack modes. Blight maximizes damage against a single identified plant creature. Active Search must beat an existing Stealth result under the [2014 contest rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/using-ability-scores).
- Conjure spells require summon profiles. Group initiative and hostility after loss of concentration can require GM action. Check Sentinel paths across floors and terrain separately. Verify Twinned Spell targeting and point pools on the actual character.
- Revised-format parsers, historical release notes, inactive code and upstream extension fixtures remain for compatibility. Some upstream text still references revised data. New labels may fall back to English. Regenerated references describe the API and do not certify rules parity.
- The automated suite includes generic engine tests, mock Foundry hooks, and tests of optional or historical data. `tests/fixtures/revised-examples.mjs` is test-only. Those checks do not measure legacy coverage. Run the live scenarios above before adoption.

## Verification

Run `npm ci`, `npm run packs`, `npm run reference`, `npm test`, `npm run lint` and `git diff --check`. The following checks ran in a fresh local Foundry 14.370 world on dnd5e 6.1.2 with Core alone, a GM and a separate player owning a linked NPC. No campaign migration was tested.

- The GM saw Core decline Modern rules. Both clients reported active Core in Legacy mode, shared the same scene and synchronized the player's token movement.
- Surprise blocked the action check and cleared on both clients at the end of the first turn.
- Player-initiated native attack rolls exercised the choice dialog and automated damage. Legacy Sharpshooter applied −5 and +10 once. An explicitly revised feat gave no choice or bonus. A powered Great Weapon Master hit reduced HP from 50 to 29, then a declined critical hit reduced it to 13. Neither added proficiency damage.
- Direct calls to the contest resolver with automatic defense selection produced opposed rolls and both outcomes. Concurrent calls to the Sleep resolver on one chat message produced one HP pool and one 60-second effect. One point of damage woke the target on both clients.
- These resolver checks did not cover manual defense selection or template placement. Further checks follow below.

### Follow-up multiplayer checks

The repeat run used a fresh world with Core alone. A second player joined as the defender for the smite and reach tests. The QA driver used browser actions, native activities and direct calls to individual resolvers. These checks cover different portions of the workflow.

- The player picked Athletics over Acrobatics in a grapple contest. The oversized target was excluded. A nonlethal shortsword hit left the target stable at zero and healing removed unconsciousness. A Small attacker had disadvantage with a heavy weapon. An untrained character's shield penalized Strength and Dexterity. Crossbow Expert removed the adjacent Fire Bolt penalty.
- A Stealth fixture of 12 stayed hidden against lower adjusted Perception and was spotted with a higher score. Cancelling a Sharpshooter prompt created no roll.
- On a player-controlled five-square path into glaive reach, count GM opportunity queries and compare positions across clients. Exactly one query arrived. A Sentinel hit stopped the mover at 10 feet. Declining and missing each allowed movement to 5 feet. Recheck native drags as well as planned paths after movement changes.
- Healing Word restricted a later action spell but left a one-action cantrip available. Casting an action spell first restricted Healing Word. Sleep followed by Action Surge allowed Cure Wounds. The player placed Sleep using the template helper. Separate resolver checks excluded undead and charm immunity. Counterspell resolved equal levels automatically and rolled against DC 15 for a third-level counter against fifth level. A Witch Bolt fixture dropped concentration on a miss and broke the successful link beyond 30 feet.
- The GM summon helper placed a legacy wolf using Conjure Animals. Ending concentration removed it. Player summon permissions were left at their fresh-world defaults. Hail of Thorns, Lightning Arrow and Ensnaring Strike require legacy pre-attack activities. Core no longer offers to cast them retroactively.
- Only the attacker received Divine Smite. All three clients showed one slot spent and the same weapon and radiant rolls. Rage persisted after damage, blocked casting and ended after inactivity. Linked and synthetic 11 HP wolf forms both reverted after 14 damage, leaving 32 of 35 original HP. An unlinked form also reverted on time expiry.
- Remaining coverage limits include full class advancement sheets, multi-target and complex readied spell chains, third-party modules, interrupted connections and latency over a hosted network. Offline tests and direct resolver checks do not establish full table acceptance.

### Final checks with the legacy SRD

- In a disposable world with player summon permissions, two wolves from one Conjure Animals cast shared initiative 17. Ending concentration removed both. A fresh cast gave both wolves 22. Tokens retain individual combatant entries with the same initiative. The test supplied the actor and placements to the native summon activity.
- The Ready helper held Magic Missile for one slot. With sight to the caster, the player released it after an enemy Fire Bolt. Both clients saw the same damage, concentration ended and the slot was not charged twice. In 0.304.0 the helper also spends the initial action.
- Moonbeam warned on an attempted same-turn move. A later move over a stationary creature did no immediate damage. Its next turn began with a successful Constitution save for half damage. A player reload retained the region and HP. Ending concentration removed the region.
- A Sentinel decision delayed beyond 20 seconds can stop the current movement while waiting for an outcome. After a late miss, resume the move manually. Automated tests cover late outcomes and interrupted GM queries.

### Haste and projectiles

- Legacy Haste works with a single Hastened effect. A mid-turn cast grants one restricted action. Ending it prevents movement and actions through the end of the target's next turn without imposing Incapacitated.
- Magic Missile can prepare the next same-target card once the author rolls damage. The GM waits for the previous resolution before opening the next one. Split targets and attack rolls stay sequential. Manual allocation distributes only the remaining shots.
- Isolated GM and player checks covered Haste, Shield blocking all darts, Counterspell against Shield, spell slot costs, and a split volley with one excess target selection. Network delays were simulated locally.

### 0.304.0 rehearsal

The isolated Foundry 14.370 server ran dnd5e 6.1.2 with a GM, player, DAE, libWrapper, socketlib, Sequencer, Tidy 5e, Item Piles and its dnd5e integration. These were coexistence checks. Companion modules and conflicting engines were excluded.

- Foundry Setup installed 0.303.1 from a loopback manifest and detected 0.304.0 as an upgrade. The same module ID preserved the player-owned actor, its flag and 25 items, a changed cover setting, active scene and combat. Check the manifest owner before updating. Never install both Core editions together.
- Native advancement manager clones for all 12 legacy SRD classes reached level 20 and proficiency +6. The test applied automatic grants and inspected choices, without completing interactive build decisions or testing paid subclasses.
- A player accepted Frenzy on a legacy Rage effect. Ending the effect removed the marker and added one exhaustion level. The Ready helper spent one action and one slot for Magic Missile. A forced high-DC Sleet Storm turn-start check ended that concentration on failure, while entry alone triggered no concentration roll.
- Closing the GM client during an opportunity reaction denied movement. Rejoining preserved HP and the token position. The test called Core's movement resolver directly. A real hosted server and external package distribution were outside this rehearsal.

Rules reference: [2014 Basic Rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014), especially [Combat](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/combat), [Using Ability Scores](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/using-ability-scores) and [Conditions](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/appendix-a-conditions).
