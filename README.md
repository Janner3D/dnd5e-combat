# DAS Legacy · Core for D&D 2014

Public beta fork of [Darshyne’s DAS Core](https://github.com/Darshyne/dnd5e-combat) for Foundry V14 and dnd5e 6.x. MIT attribution and the upstream package ID are preserved. This is a standalone 2014 conversion in progress. See [coverage and test plan](docs/legacy-2014.md) before installing.

- Select **Legacy (2014)** in the system rules settings. Core stays inactive under Modern rules and with Midi-QOL.
- **Character advancement stays native to dnd5e.** Players can create characters and level up with DAS disabled or absent. Use the normal character sheet and advancement prompts. [Suite compatibility requirements](docs/legacy-2014.md#native-character-advancement) apply to Core and companion development.
- Use 2014 documents. Existing 2024 sheets, class progressions, spells and compendiums are not converted automatically.
- Test in a separate world first. Upstream Core and this fork share the same module ID. Keep only one installed.
- This fork deliberately keeps the upstream ID for settings, flags, compendium links and companion APIs. Install from the Legacy manifest only. Check that the installed manifest points to Janner3D/dnd5e-combat before updating. Lock the module between deliberate updates. To switch editions, back up your world and module folder first, remove the existing package and install the intended edition. Do not switch editions in a running world.
- Core works on its own. For [shared object interactions](docs/legacy-2014.md#shared-object-interactions), use Core 0.305.0 with Legacy Combat UI 0.45.0 and Legacy Loot & Trade 0.29.0. Upgrade Core first.

The engine patches neither the Foundry core nor the system: it only uses public hooks. It exposes an API for
neighbouring modules (`game.modules.get("dnd5e-combat").api`): UI state (`api.ui`, including the pending target
pick, `api.ui.targeting()`), walking a token up to a
target (`api.approach`), stopping this client's walks (`api.stopWalks`), the turn budget (`api.budget.issues` /
`api.budget.spend`), shared object interactions (`api.objectInteractions`), content by identifier (`api.content`), and generic hooks (`dnd5e-combat.claimClick`,
`dnd5e-combat.tokenMenu` — on other tokens and on one's own —, `dnd5e-combat.dropItems`, `dnd5e-combat.targeting`,
`dnd5e-combat.summonOnTargets` — take over a summon cast on targets —, `dnd5e-combat.criticalHit` — decide how a critical hit is handled —,
`dnd5e-combat.groundMenu` / `dnd5e-combat.doorMenu` — add entries to the context menu of a cell or a door —, `dnd5e-combat.doorUnlocked` /
`dnd5e-combat.lockAttempt` — every judged lock attempt on a door —…). It does not know any of its
neighbours by name.

The complete list — every API function with its arguments, every hook emitted and listened to, every setting, the
content keys in use and the in-game scenarios — is in [`docs/reference/`](docs/reference/README.md). Those pages are
generated from the code (`npm run reference`) and checked by the test suite; descriptions are the code's own comments,
in French. `docs/reference/surface.json` is the bare contract a neighbouring module can check in its own tests.

A creature module can declare the rules for its own abilities, by dnd5e identifier, without touching the
engine:

```js
Hooks.once("dnd5e-combat.registerContent", register => register("my-module", {
  "my-identifier": { /* keys documented at the top of module/scripts/core/content/content.mjs */ }
}));
```

Or call `api.content.register(source, table)` later on. Each entry is validated just like the bundled content.

Items that carry no usable identifier (an item whose identifier dnd5e derived from its name, a premium item without one) can
be mapped by document id in the same call: `register(source, table, { sources: { "<16-character document id>": "my-identifier" } })`.
The engine recognises the item by the id of its compendium source, or by its own id. `api.content.sources()` lists what was
registered; `unregister(source)` removes the table and its sources.

For tools that build rules without code, `api.content.recipes` describes the common building blocks (bonus damage,
advantage, condition on a hit or a failed save, push/pull, repeated save, lasting zone, aura, reaction, teleport,
summon…) as typed form fields, and `api.content.recipes.build(recipes, { identifier })` turns them into an entry
(`module/scripts/core/content/recipes.mjs`). [DAS · Homebrew](https://github.com/Darshyne/darsh-homebrew) uses it.

## Automation levels

The first setting of the module picks one of three levels (changing it reloads the world):

- **Essentials** — mouse-driven movement, context menus, turn budget, vision and interface; rolls stay dnd5e's own.
- **Assisted** — rolls are also chained and resolved (attack, damage applied, saving throws), with the general rules
  (conditions, cover, Concentration, 0 Hit Points, Opportunity Attacks).
- **Full** (default) — plus the automation specific to each spell, feature and monster, and content registered by other
  modules.

`api.level()` / `api.levelAtLeast(level)` tell neighbour modules which level is active.

## Supported content

Use the 2014 edition of each spell, class, species, feat and equipment item. Automation depends on identifiers and activities. See the coverage notes for manual adjudication and known gaps. The revised PHB replacement diagnostics and their macros are unavailable in Legacy.

## Darshyne's Automation Suite

| Module | Role |
|---|---|
| [`dnd5e-combat`](https://github.com/Janner3D/dnd5e-combat) | This module: rules, combat, movement, vision |
| [`darsh-dnd-ui`](https://github.com/Janner3D/darsh-dnd-ui) | Combat UI (action bar, party portraits, initiative strip) |
| [`darsh-loot`](https://github.com/Janner3D/darsh-loot) | Loot, containers, theft, merchants |
| [`dnd5e-lumiere`](https://github.com/Janner3D/dnd5e-lumiere) | Shadows and ambience, purely visual |
| [`darsh-animations`](https://github.com/Darshyne/darsh-animations) | Boss Loot (BLFX) animations for abilities it does not recognise |
| [`darsh-homebrew`](https://github.com/Darshyne/darsh-homebrew) | Step-by-step creator of automated items, no code |

## Reporting a bug

DAS · Core has a built-in bug report. Right after the problem, before reloading: *Game Settings* tab → **DAS Settings** →
*General* → **DAS bug report** → *Open the report* (or right-click a token → **Bug report…**). It gathers your Foundry,
dnd5e and DAS versions, your active modules, the errors DAS recorded (on the active GM, the players' too) and the engine's
latest actions. Player names become roles and the world name is hidden; nothing leaves your computer until you click.

Review the report locally before sharing it. Remove private details and copyrighted book text. For Legacy issues, record the steps to reproduce and the versions of Core, Foundry and dnd5e. The upstream project's support channels are for its own releases.

## Installation

1. Back up your world and test in a separate Foundry V14 data directory with dnd5e 6.x.
2. In Setup, open Add-on Modules → Install Module and paste the [Legacy manifest](https://github.com/Janner3D/dnd5e-combat/releases/latest/download/module.json) into the Manifest URL field.
3. Set the system to Legacy (2014), disable Midi-QOL and enable DAS Legacy · Core. Reload and check a player-owned character in a test encounter. Character advancement remains native.
4. If Core is inactive, check the selected rules and conflicting modules. If an update points to the upstream edition, stop and check the package source before continuing.

For a source build, run `npm ci` and `npm run packs`, then copy the contents of `module/` to `Data/modules/dnd5e-combat/` while Foundry is closed.

Run `npm test` and `npm run lint` from the repository root. Run `npm run reference` after changing the public API, content or settings.

## Translations

The module ships English, French, Brazilian Portuguese (pt-BR translation by Henrique, [@henriquebot](https://github.com/henriquebot)), Italian, and Simplified Chinese (cn). To add a language, copy `module/lang/en.json` to `module/lang/<code>.json`,
translate the values (keep the `{placeholders}`), and add an entry to `languages` in `module/module.json`; missing keys
fall back to English. `tests/das-i18n.test.mjs` checks that every key used in the code exists, and that a translation has no
extra key, empty value or different `{placeholder}`.

A few automations read the rules text of items (durations such as "until the end of its next turn", ability drains,
swallowing): they understand English and French descriptions. In a world whose item descriptions are in another language,
those few fall back to dnd5e's native behaviour.

## License

Code under the MIT license (see `LICENSE`).

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC,
available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0
International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

This module is not affiliated with, nor endorsed by, Wizards of the Coast. It contains no content from the
premium books or modules: it automates the items those modules provide, based on their dnd5e identifier.

## Cross-module regression tests

[View GitHub Actions runs](https://github.com/Janner3D/dnd5e-combat/actions/workflows/tests.yml?query=branch%3Acodex%2F2014-rules)

Every push to `codex/2014-rules` and every pull request using this workflow runs the Core, Combat UI, Loot & Trade, Shadows & Ambience, Animations and Homebrew suites on Ubuntu with Node 22. The triggering repository uses the event commit (the proposed merge for a pull request). The other five repositories use their latest `codex/2014-rules` commits. Check the run summary for the six exact revisions.

To repeat the checks manually, select **Tests** in GitHub Actions, choose **Run workflow** and select **codex/2014-rules**. From GitHub CLI use `gh workflow run tests.yml --repo Janner3D/dnd5e-combat --ref codex/2014-rules`.

The runner installs locked dependencies, runs Vitest and ESLint in each repository, checks Core's generated reference and tests the companion contracts against that checkout. Release testing still needs an isolated Foundry installation for multiplayer, licensed content and the installed dnd5e stylesheet. This workflow has read-only repository access and does not publish releases.
