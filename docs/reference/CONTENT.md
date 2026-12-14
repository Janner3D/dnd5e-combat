# Contenu par identifiant

> Généré par `npm run reference` (`tools/reference.mjs`) : ne pas modifier à la main. `npm test` échoue si cette page n'est plus à jour.

893 identifiants dnd5e ont une entrée dans le contenu livré (`content/`, schéma `core/content/content.mjs`). Cette page
répond à « quels items utilisent telle clé » ; ce qu'une clé veut dire est dans le schéma (`core/content/entry.mjs`). Pour un item
précis en jeu : `api.content.of(item)`, `api.content.inspect(actor)`.

## Clés d'une entrée

| Clé | Entrées | Exemples |
|---|---|---|
| `absorb` | 1 | `arcane-ward` |
| `actionEnds` | 22 | `black-tentacles`, `earthquake`, `ensnaring-strike`, `essence-of-ether`, `evards-black-tentacles`, `eyebite`, … |
| `actionOrBonus` | 4 | `coward-spirit`, `fetid-cloud`, `mm-beholder-eye-rays`, `slow` |
| `advantageIfFighting` | 6 | `charm-monster`, `charm-person`, `dominate-beast`, `dominate-monster`, `dominate-person`, `modify-memory` |
| `afterSneak` | 1 | `wails-from-the-grave` |
| `antimagicZone` | 2 | `antimagic-cone`, `antimagic-field` |
| `atTurnStart` | 2 | `aura-of-vitality`, `phantasmal-force` |
| `atZero` | 3 | `ancient-might`, `necrotic-husk`, `power-of-shadow` |
| `aura` | 13 | `aura-of-alacrity`, `aura-of-authority`, `aura-of-bravery`, `aura-of-courage`, `aura-of-devotion`, `aura-of-protection`, … |
| `avoidance` | 1 | `avoidance` |
| `backfire` | 1 | `horn-of-blasting` |
| `banishes` | 4 | `banishing-smite`, `banishment`, `hurl-through-hell`, `maze` |
| `barrier` | 15 | `antilife-shell`, `scroll-of-protection-aberration-enchanted`, `scroll-of-protection-beast-enchanted`, `scroll-of-protection-celestial-enchanted`, `scroll-of-protection-construct-enchanted`, `scroll-of-protection-dragon-enchanted`, … |
| `basicActions` | 5 | `cunning-action`, `deathless-agility`, `expeditious-retreat`, `nimble-escape`, `shadow-stealth` |
| `blessedHealer` | 1 | `blessed-healer` |
| `blink` | 1 | `blink` |
| `blocksHealing` | 6 | `chill-touch`, `mm-beholder-eye-rays`, `pale-tincture`, `swarm`, `sword-of-wounding-enchanted`, `wrath-of-the-wild` |
| `blocksTempHp` | 1 | `swarm` |
| `bolt` | 1 | `call-lightning` |
| `bonusAttack` | 1 | `great-weapon-master` |
| `breaksOn` | 9 | `dust-of-disappearance`, `invisibility`, `mind-sliver`, `mislead`, `potion-of-invisibility`, `psychic-veil`, … |
| `breathAdvantage` | 1 | `dragon-scale-mail-enchanted` |
| `burns` | 1 | `alchemists-fire` |
| `burst` | 3 | `heat-metal`, `ice-knife`, `jolt-to-life` |
| `byWounds` | 1 | `toll-the-dead` |
| `carriedLight` | 13 | `bullseye-lantern`, `candle`, `flame-tongue-enchanted`, `helm-of-brilliance-enchanted`, `hooded-lantern`, `lamp`, … |
| `castDuration` | 1 | `oil-of-slipperiness` |
| `casterPulse` | 6 | `cloudkill`, `delayed-blast-fireball`, `earthquake`, `incendiary-cloud`, `storm-of-vengeance`, `tsunami` |
| `castTargets` | 1 | `potion-of-animal-friendship` |
| `catalyst` | 1 | `second-skin` |
| `cellWall` | 2 | `blade-barrier`, `wall-of-thorns` |
| `chain` | 1 | `chain-lightning` |
| `checkPoses` | 1 | `maze` |
| `choice` | 21 | `antipathy-sympathy`, `beguiling-magic`, `bestow-curse`, `blindness-deafness`, `blur`, `broom-of-flying`, … |
| `climbsOnTurn` | 1 | `acrobatic-movement` |
| `coats` | 1 | `poison-basic` |
| `combatInspiration` | 1 | `combat-inspiration` |
| `compels` | 1 | `compulsion` |
| `concentrationBreaker` | 1 | `mage-slayer` |
| `confusion` | 1 | `confusion` |
| `counter` | 3 | `absorption-ioun-stone`, `counterspell`, `greater-absorption-ioun-stone` |
| `coverThrough` | 3 | `blade-barrier`, `prismatic-wall`, `wind-wall` |
| `critFeeds` | 1 | `sword-of-life-stealing-enchanted` |
| `critMark` | 2 | `crusher`, `slasher` |
| `cures` | 12 | `dispel-evil-and-good`, `greater-restoration`, `hand-of-healing`, `lay-on-hands`, `lesser-restoration`, `physicians-touch`, … |
| `curesAll` | 7 | `elixir-of-health`, `hand-of-ultimate-mercy`, `heal`, `keoghtoms-ointment`, `mass-heal`, `potion-of-vitality`, … |
| `curesOn` | 4 | `dispel-evil-and-good`, `hand-of-healing`, `lay-on-hands`, `physicians-touch` |
| `damageByCount` | 1 | `ring-of-shooting-stars` |
| `damageShield` | 1 | `ring-of-warmth` |
| `dataFixes` | 127 | `antilife-shell`, `antimatter-rifle`, `antitoxin`, `armor-of-vulnerability`, `atlas-of-endless-horizons`, `aversion-to-fire`, … |
| `devours` | 1 | `blackrazor` |
| `difficultTerrain` | 15 | `black-tentacles`, `blade-barrier`, `earthquake`, `entangle`, `evards-black-tentacles`, `grease`, … |
| `discharge` | 1 | `path-to-the-grave` |
| `discipleOfLife` | 1 | `disciple-of-life` |
| `dispel` | 1 | `dispel-magic` |
| `drain` | 9 | `bite`, `draining-kiss`, `draining-swipe`, `energy-drain`, `fell-word`, `life-drain`, … |
| `drawsOnEnd` | 1 | `living-shadow` |
| `dropsEffects` | 2 | `draconic-strike`, `mm-beholder-eye-rays` |
| `duplicates` | 1 | `mirror-image` |
| `durationByLevel` | 1 | `bestow-curse` |
| `duringRage` | 1 | `mindless-rage` |
| `effectChanges` | 19 | `caltrops`, `contagion`, `fool`, `gaseous-form`, `heat-metal`, `hex`, … |
| `effectDurations` | 4 | `blessing-of-the-trickster`, `dust-of-disappearance`, `scroll-of-protection`, `wand-of-paralysis` |
| `effectEnds` | 43 | `aberrant-anatomy`, `aversion-to-fire`, `booming-blade`, `chill-touch`, `devour-intellect`, `echoing-soul`, … |
| `effectsExpire` | 1 | `blessing-of-the-trickster` |
| `effectsFirst` | 2 | `aid`, `heroes-feast` |
| `effectsIf` | 11 | `esoteric-ward`, `hammer-of-thunderbolts-enchanted`, `mm-werebear-bite`, `mm-wereboar-gore`, `mm-wererat-bite`, `mm-weretiger-bite`, … |
| `effectStatuses` | 6 | `coward-spirit`, `death-curse`, `divine-word`, `mm-beholder-eye-rays`, `mm-pseudodragon-sting`, `poisoned-needle` |
| `effectThen` | 1 | `haste` |
| `effectWhile` | 7 | `bracers-of-defense`, `defense`, `dueling`, `fast-movement`, `heavy-armor-master`, `medium-armor-master`, … |
| `elementalAdept` | 1 | `elemental-adept` |
| `elusive` | 1 | `elusive` |
| `emanation` | 18 | `avenging-angel`, `death-burst`, `death-throes`, `deathly-stench`, `fear-aura`, `fetid-aura`, … |
| `empower` | 1 | `vampiric-bite` |
| `enchantTarget` | 4 | `booming-blade`, `elemental-weapon`, `magic-weapon`, `pact-of-the-blade` |
| `encloses` | 3 | `bead-of-force`, `otilukes-resilient-sphere`, `resilient-sphere` |
| `endActivity` | 1 | `shade-spirit` |
| `endsCurses` | 2 | `greater-restoration`, `remove-curse` |
| `endsOnUse` | 1 | `dispel-evil-and-good` |
| `endsWhen` | 29 | `animated-shield`, `banishment`, `bestow-curse`, `compelled-duel`, `compulsion`, `confusion`, … |
| `endurance` | 1 | `relentless-endurance` |
| `escapeCheck` | 1 | `wrathful-smite` |
| `etherealShift` | 2 | `ethereal-jaunt`, `ethereal-stride` |
| `evasion` | 1 | `evasion` |
| `exclusiveWeapon` | 3 | `berserker-axe-enchanted`, `oathbow-enchanted`, `sword-of-vengeance-enchanted` |
| `extraFirstTurn` | 1 | `thiefs-reflexes` |
| `extraTurns` | 1 | `time-stop` |
| `fadesOnLongRest` | 2 | `raise-dead`, `resurrection` |
| `failMargins` | 3 | `lolths-sting`, `mm-homunculus-bite`, `spiders-sting` |
| `flammable` | 2 | `oil`, `web` |
| `fleeOnFailedSave` | 1 | `dissonant-whispers` |
| `flurry` | 1 | `swift-quiver` |
| `forcedAttack` | 1 | `crown-of-madness` |
| `formLock` | 1 | `moonbeam` |
| `forOneAttack` | 1 | `mm-riposte` |
| `fortitude` | 1 | `undead-fortitude` |
| `freeSomatic` | 1 | `war-caster` |
| `globe` | 3 | `antimagic-field`, `globe-of-invulnerability`, `tiny-hut` |
| `gmAlert` | 45 | `antilife-shell`, `antimagic-field`, `compulsion`, `conjure-elemental`, `delayed-blast-fireball`, `divine-word`, … |
| `grants` | 1 | `dragons-breath` |
| `grantsAction` | 1 | `action-surge` |
| `grantsConditionImmunities` | 3 | `ancient-might`, `natures-ward`, `ring-of-free-action` |
| `grantsResistances` | 2 | `avatar-of-battle`, `necrotic-husk` |
| `grantsSpeeds` | 5 | `athlete`, `cloak-of-arachnida`, `gloves-of-swimming-and-climbing`, `ring-of-elemental-command-air`, `slippers-of-spider-climbing` |
| `grappleDamage` | 2 | `barbed-hide`, `unarmed-fighting` |
| `greatWeaponFighting` | 1 | `great-weapon-fighting` |
| `halfOnMiss` | 2 | `acid-arrow`, `melfs-acid-arrow` |
| `haltOnReaction` | 1 | `sentinel` |
| `hardToPerceive` | 1 | `cloak-of-elvenkind` |
| `healMax` | 1 | `beacon-of-hope` |
| `healPool` | 4 | `clockwork-cavalcade`, `inspiring-smite`, `mass-heal`, `preserve-life` |
| `healRaisesMax` | 1 | `heroes-feast` |
| `healsDownedMax` | 1 | `circle-of-mortality` |
| `hidesBehindLarger` | 1 | `naturally-stealthy` |
| `hitDefense` | 1 | `defensive-tactics` |
| `hitInstead` | 1 | `energy-bow-enchanted` |
| `hitRider` | 15 | `crusher`, `disarming-attack`, `distracting-strike`, `eldritch-smite`, `feral-pounce`, `form-of-dread`, … |
| `holdsStill` | 1 | `steady-aim` |
| `hpTiers` | 3 | `divine-word`, `power-word-kill`, `power-word-stun` |
| `ignoresResistance` | 4 | `grave-touched`, `poisoner`, `touch-of-death`, `vorpal-sword-enchanted` |
| `includesOrigin` | 3 | `bag-of-beans`, `dust-of-disappearance`, `dust-of-sneezing-and-choking` |
| `interposeShield` | 1 | `shield-master` |
| `jump` | 4 | `athlete`, `boots-of-striding-and-springing`, `jump`, `second-story-work` |
| `keepsProne` | 2 | `hideous-laughter`, `tashas-hideous-laughter` |
| `keepsSpeed` | 1 | `freedom-of-movement` |
| `killsAtZero` | 1 | `disintegrate` |
| `kindles` | 1 | `tinderbox` |
| `knownToOrigin` | 1 | `mind-spike` |
| `leash` | 1 | `compelled-duel` |
| `leavesEffects` | 1 | `mark-of-sacrifice` |
| `levitate` | 1 | `levitate` |
| `lifesteal` | 2 | `consume-energy`, `vampiric-touch` |
| `light` | 12 | `continual-flame`, `darkness`, `daylight`, `faerie-fire`, `fire-shield`, `flame-blade`, … |
| `limitedAction` | 1 | `haste` |
| `magical` | 23 | `animate-trees`, `captains-charm`, `darkness-aura`, `deathly-teleport`, `ethereal-jaunt`, `ethereal-stride`, … |
| `magicEvasion` | 1 | `circle-of-power` |
| `martialArts` | 1 | `martial-arts` |
| `maxSpellDamageVs` | 1 | `demonomicon-of-iggwilv` |
| `metamagic` | 4 | `distant-spell`, `quickened-spell`, `subtle-spell`, `twinned-spell` |
| `minRange` | 2 | `mangonel`, `trebuchet` |
| `movable` | 1 | `moonbeam` |
| `movesAfter` | 1 | `instinctive-pounce` |
| `noActions` | 1 | `stinking-cloud` |
| `noAttacksOrSpells` | 2 | `gaseous-form`, `wind-walk` |
| `noBonus` | 2 | `confusion`, `ice-spear` |
| `noDamage` | 8 | `avenger-spirit`, `bestow-curse`, `ensnaring-strike`, `feinting-attack`, `geas`, `goading-attack`, … |
| `noOpportunity` | 18 | `agile`, `blazing-movement`, `bubble-dash`, `charging-horn`, `engulf`, `entangling-trail`, … |
| `noOpportunityAttacks` | 1 | `open-hand-technique` |
| `noRangedWeapons` | 1 | `storm-of-vengeance` |
| `noReactions` | 7 | `arms-of-hadar`, `confusion`, `fetid-cloud`, `mm-beholder-eye-rays`, `shocking-grasp`, `slow`, … |
| `noSpells` | 1 | `feeblemind` |
| `noTeleport` | 1 | `dimensional-shackles` |
| `notOnSlippery` | 1 | `slippers-of-spider-climbing` |
| `obscures` | 9 | `cloudkill`, `eversmoking-bottle`, `fog-cloud`, `grenade-smoke`, `incendiary-cloud`, `sleet-storm`, … |
| `oncePerCastRules` | 5 | `elemental-affinity-acid`, `elemental-affinity-cold`, `elemental-affinity-fire`, `elemental-affinity-lightning`, `elemental-affinity-poison` |
| `onDamageTaken` | 2 | `aversion-to-fire`, `freeze` |
| `oneAttack` | 1 | `booming-blade` |
| `onFell` | 1 | `dark-ones-blessing` |
| `onHit` | 2 | `dagger-of-venom`, `sword-of-wounding-enchanted` |
| `onNatural1` | 6 | `aberrant-anatomy`, `echoing-soul`, `gathered-whispers`, `living-shadow`, `symbiotic-being`, `watchers` |
| `onUsesSpent` | 6 | `manual-of-bodily-health`, `manual-of-gainful-exercise`, `manual-of-quickness-of-action`, `tome-of-clear-thought`, `tome-of-leadership-and-influence`, `tome-of-understanding` |
| `openHand` | 1 | `open-hand-technique` |
| `opportunityDisadvantage` | 1 | `boots-of-speed` |
| `orders` | 1 | `command` |
| `overchannel` | 1 | `overchannel` |
| `panic` | 2 | `eyebite`, `fear` |
| `pendingDie` | 1 | `feinting-attack` |
| `persistentRage` | 1 | `persistent-rage` |
| `pickTargets` | 7 | `aura-of-vitality`, `beacon-of-hope`, `clockwork-cavalcade`, `inspiring-smite`, `mass-cure-wounds`, `mass-heal`, … |
| `piercer` | 1 | `piercer` |
| `placesSummons` | 6 | `animate-dead`, `conjure-animals`, `grasping-vine`, `phantom-steed`, `project-image`, `summon-undead` |
| `pointWall` | 5 | `arcane-gate`, `demiplane`, `gate`, `magnificent-mansion`, `mordenkainens-magnificent-mansion` |
| `portent` | 2 | `greater-portent`, `portent` |
| `potionEffect` | 2 | `potion-of-diminution`, `potion-of-growth` |
| `prismatic` | 2 | `prismatic-spray`, `prismatic-wall` |
| `projectiles` | 4 | `eldritch-blast`, `magic-missile`, `scorching-ray`, `steel-wind-strike` |
| `quickStand` | 1 | `athlete` |
| `quietPose` | 13 | `black-tentacles`, `blade-barrier`, `cloud-of-daggers`, `cloudkill`, `control-water`, `evards-black-tentacles`, … |
| `rage` | 1 | `rage` |
| `rangedDefense` | 2 | `arrow-catching-shield`, `shield-of-missile-attraction` |
| `rangedFeat` | 4 | `1-wand-of-the-war-mage-enchanted`, `crossbow-expert`, `sharpshooter`, `spell-sniper` |
| `ranges` | 18 | `bastion-of-law`, `dragons-breath`, `dynamite-stick`, `elder-champion`, `hand-of-healing`, `hand-of-ultimate-mercy`, … |
| `reactions` | 2 | `reactive`, `reactive-heads` |
| `reactiveSpell` | 1 | `war-caster` |
| `reactiveStrike` | 1 | `polearm-master` |
| `recast` | 7 | `alter-self`, `call-lightning`, `expeditious-retreat`, `flame-blade`, `swift-quiver`, `telekinesis`, … |
| `recastCost` | 2 | `flame-blade`, `swift-quiver` |
| `reckless` | 1 | `reckless-attack` |
| `reducesForcedMove` | 1 | `dwarven-plate-enchanted` |
| `regainOnInitiative` | 2 | `deaths-friend`, `superior-inspiration` |
| `regainOnShortRest` | 1 | `font-of-inspiration` |
| `regeneration` | 1 | `regeneration` |
| `relentless` | 1 | `relentless-rage` |
| `replacesAttack` | 5 | `acid`, `alchemists-fire`, `holy-water`, `net`, `oil` |
| `rerollInitiative` | 1 | `survivor-ravenloft` |
| `resize` | 1 | `enlarge-reduce` |
| `revealsInvisible` | 1 | `faerie-fire` |
| `revivesFull` | 2 | `resurrection`, `true-resurrection` |
| `rollBonus` | 15 | `ambush`, `commanding-presence`, `dark-ones-own-luck`, `fanatical-focus`, `indomitable`, `knowledge-from-a-past-life`, … |
| `rollDisadvantage` | 2 | `sunlight-weakness`, `vampire-weakness` |
| `rolledAc` | 1 | `bait-and-switch` |
| `savageAttacker` | 1 | `savage-attacker` |
| `saveAdvantage` | 20 | `aura-of-purity`, `beguiling-twist`, `belt-of-dwarvenkind`, `brave`, `circle-of-power`, `dwarven-resilience`, … |
| `saveAdvantageFrom` | 1 | `protection-from-evil-and-good` |
| `saveAdvantageSize` | 1 | `ensnaring-strike` |
| `saveAutoSuccess` | 4 | `enthrall`, `falling-net`, `flesh-to-stone`, `mirror-of-life-trapping` |
| `saveAutoSuccessAgainst` | 1 | `greater-magic-resistance` |
| `saveDamage` | 6 | `black-tentacles`, `contact-other-plane`, `evards-black-tentacles`, `holy-water`, `pale-tincture`, `poisoned-darts` |
| `savedEffects` | 5 | `flesh-to-stone`, `heat-metal`, `mace-of-disruption`, `ottos-irresistible-dance`, `ray-of-enfeeblement` |
| `saveDisadvantageAgainst` | 1 | `demon-armor-enchanted` |
| `saveDisadvantageFor` | 5 | `blight`, `sunbeam`, `sunburst`, `talisman-of-pure-good`, `talisman-of-ultimate-evil` |
| `saveIgnoresCover` | 1 | `sacred-flame` |
| `saveReflect` | 1 | `staff-of-charming` |
| `saveResist` | 1 | `staff-of-charming` |
| `scatter` | 2 | `ball-bearings`, `caltrops` |
| `scoreFloor` | 1 | `indomitable-might` |
| `sculptSpells` | 1 | `sculpt-spells` |
| `searchBonus` | 4 | `eyes-of-the-eagle`, `robe-of-eyes`, `sharp-eye-ravenloft`, `watchers` |
| `seesInvisible` | 1 | `see-invisibility` |
| `seesThroughOwnDarkness` | 1 | `power-of-shadow` |
| `selfZone` | 1 | `forbiddance` |
| `sense` | 5 | `detect-evil-and-good`, `detect-magic`, `detect-poison-and-disease`, `detect-thoughts`, `sense-magic` |
| `sharesSpace` | 7 | `air-form`, `fire-form`, `gaseous-form`, `misty-form`, `swarm`, `water-form`, … |
| `silences` | 1 | `silence` |
| `singleAttack` | 1 | `slow` |
| `slippery` | 2 | `grease`, `oil` |
| `slotRecovery` | 2 | `arcane-recovery`, `natural-recovery` |
| `smite` | 1 | `divine-smite` |
| `sneakAttack` | 1 | `sneak-attack` |
| `sniper` | 1 | `skulker` |
| `spellAttacksMiss` | 1 | `greater-magic-resistance` |
| `spellDamageRerolls` | 1 | `empowered-spell` |
| `spellDamageTypes` | 2 | `grave-touched`, `transmuted-spell` |
| `spellFixes` | 1 | `wand-of-fear` |
| `spellsInAttack` | 1 | `bladesinger-extra-attack` |
| `spellTargets` | 2 | `ring-of-animal-influence`, `trident-of-fish-command` |
| `stabilizes` | 1 | `healers-kit` |
| `stableAtZero` | 1 | `umbral-dagger` |
| `standsWithReaction` | 1 | `power-word-heal` |
| `storm` | 1 | `call-lightning` |
| `stunningStrike` | 1 | `stunning-strike` |
| `summon` | 92 | `animate-dead`, `animate-objects`, `arcane-eye`, `arcane-hand`, `arcane-sword`, `baba-yagas-dancing-broom`, … |
| `summonEffectsOnCaster` | 1 | `mislead` |
| `supremeHealing` | 1 | `supreme-healing` |
| `swallow` | 2 | `engulf`, `swallow` |
| `swapPlaces` | 1 | `bait-and-switch` |
| `sweep` | 1 | `sweeping-attack` |
| `swornEnemy` | 1 | `oathbow-enchanted` |
| `targetedSummon` | 1 | `finger-of-death` |
| `targets` | 25 | `animal-friendship`, `blight`, `calm-emotions`, `cause-fear`, `channel-divinity`, `channel-divinity-cleric`, … |
| `teleport` | 6 | `clouds-jaunt`, `dimension-door`, `mist-walker`, `misty-step`, `shadow-walk`, `travel-along-the-tree` |
| `tether` | 1 | `witch-bolt` |
| `thinWall` | 5 | `prismatic-wall`, `wall-of-force`, `wall-of-ice`, `wall-of-stone`, `wind-wall` |
| `thrownDamage` | 1 | `thrown-weapon-fighting` |
| `trace` | 6 | `armor-of-agathys`, `blade-ward`, `dispel-evil-and-good`, `flame-blade`, `produce-flame`, `steady-aim` |
| `triggers` | 236 | `absorb-elements`, `absorption-ioun-stone`, `acid-arrow`, `air-element`, `ancient-might`, `animal-friendship`, … |
| `turnStartHeal` | 1 | `survivor` |
| `untypedDamage` | 3 | `freezing-sphere`, `mm-wight-life-drain`, `otilukes-freezing-sphere` |
| `upkeep` | 1 | `crown-of-madness` |
| `usageLimits` | 11 | `action-surge`, `flame-blade`, `hammer-of-thunderbolts-enchanted`, `indomitable`, `pact-of-the-chain`, `plant-growth`, … |
| `wallAura` | 1 | `prismatic-wall` |
| `walls` | 7 | `forcecage`, `prismatic-wall`, `wall-of-fire`, `wall-of-force`, `wall-of-ice`, `wall-of-stone`, … |
| `wallSide` | 1 | `wall-of-fire` |
| `wardsAtZero` | 1 | `death-ward` |
| `wardsConditions` | 2 | `magic-circle`, `protection-from-evil-and-good` |
| `wardsDetection` | 3 | `mind-blank`, `nondetection`, `sequester` |
| `weaponMaterial` | 4 | `booming-blade`, `conjure-barrage`, `conjure-volley`, `steel-wind-strike` |
| `willingFails` | 4 | `enlarge-reduce`, `levitate`, `otilukes-resilient-sphere`, `resilient-sphere` |
| `windward` | 1 | `gust-of-wind` |
| `wrath` | 2 | `berserker-axe-enchanted`, `sword-of-vengeance-enchanted` |
| `zoneAffects` | 13 | `brute-spirit`, `conjure-barrage`, `conjure-volley`, `cordon-of-arrows`, `coward-spirit`, `decanter-of-endless-water`, … |
| `zoneBound` | 1 | `spirit-guardians` |
| `zoneCharges` | 1 | `cordon-of-arrows` |
| `zoneEffects` | 2 | `magic-circle`, `silence` |
| `zoneEnd` | 1 | `delayed-blast-fireball` |
| `zoneLasts` | 2 | `antimagic-cone`, `symbol` |
| `zoneMax` | 2 | `decanter-of-endless-water`, `slow` |

## Déclencheurs : moment → action

| Moment → action | Entrées | Exemples |
|---|---|---|
| `allyAttacks → bonus` | 1 | `cosmic-omen` |
| `allyAttacks → use` | 1 | `cosmic-omen` |
| `allyIsDamaged → absorb` | 1 | `projected-ward` |
| `allyIsDamaged → use` | 1 | `projected-ward` |
| `allyIsHit → halve` | 1 | `sentinel-at-deaths-door` |
| `allyIsHit → penalty` | 1 | `cutting-words` |
| `allyIsHit → reduce` | 2 | `interception`, `psionic-power` |
| `allyIsHit → uncrit` | 1 | `sentinel-at-deaths-door` |
| `allyIsHit → use` | 5 | `cutting-words`, `interception`, `psionic-power`, `sentinel-at-deaths-door`, `wrath-of-the-wild` |
| `castsSpell → use` | 3 | `absorption-ioun-stone`, `counterspell`, `greater-absorption-ioun-stone` |
| `endOfTurn → damage` | 6 | `acid-arrow`, `melfs-acid-arrow`, `phantasmal-killer`, `vampire-weakness`, `vitriolic-sphere`, `weird` |
| `endOfTurn → remove` | 5 | `acid-arrow`, `command`, `melfs-acid-arrow`, `steady-aim`, `vitriolic-sphere` |
| `endOfTurn → resave` | 38 | `beguiling-magic`, `blinding-smite`, `blindness-deafness`, `carrion-crawler-mucus`, `cause-fear`, `compulsion`, … |
| `enemyAttacked → use` | 1 | `soul-of-vengeance` |
| `enemyAttacks → disadvantage` | 1 | `warding-flare` |
| `enemyAttacks → intercept` | 1 | `arrow-catching-shield` |
| `enemyAttacks → penalty` | 1 | `cosmic-omen` |
| `enemyAttacks → use` | 3 | `arrow-catching-shield`, `cosmic-omen`, `warding-flare` |
| `enter → replay` | 3 | `ball-bearings`, `caltrops`, `prismatic-wall` |
| `enter,turnEnd → replay` | 8 | `control-water`, `cordon-of-arrows`, `forbiddance`, `grease`, `incendiary-cloud`, `insect-plague`, … |
| `enter,turnStart → replay` | 11 | `black-tentacles`, `blade-barrier`, `cloud-of-daggers`, `cloudkill`, `evards-black-tentacles`, `moonbeam`, … |
| `failedSave → banish` | 2 | `dispel-evil-and-good`, `divine-word` |
| `failedSave → breakConcentration` | 1 | `earthquake` |
| `failedSave → disarm` | 2 | `disarming-attack`, `heat-metal` |
| `failedSave → lift` | 1 | `reverse-gravity` |
| `failedSave → mark` | 2 | `oil`, `staggering-smite` |
| `failedSave → move` | 7 | `forceful-hand`, `gust-of-wind`, `open-hand-technique`, `pushing-attack`, `telekinetic`, `thunderous-smite`, … |
| `failedSave → revertForm` | 1 | `moonbeam` |
| `failedSave → status` | 14 | `brute-spirit`, `decanter-of-endless-water`, `earthquake`, `grasping-hand`, `grease`, `mace-of-disruption`, … |
| `falls → cancel` | 1 | `ring-of-feather-falling` |
| `falls → reduce` | 1 | `slow-fall` |
| `falls → use` | 2 | `ring-of-feather-falling`, `slow-fall` |
| `falls,allyFalls → cancel` | 1 | `feather-fall` |
| `falls,allyFalls → use` | 1 | `feather-fall` |
| `hit → mark` | 1 | `booming-blade` |
| `hit → move` | 4 | `ring-of-the-ram`, `shield-of-the-cavalier`, `thorn-whip`, `vine-attack` |
| `hit → status` | 6 | `eldritch-smite`, `giant-slayer-enchanted`, `hammer-of-thunderbolts-enchanted`, `mace-of-smiting`, `sword-of-sharpness-enchanted`, `vine-attack` |
| `isAttacked → disadvantage` | 1 | `limited-foresight` |
| `isAttacked → use` | 1 | `limited-foresight` |
| `isAttacked → ward` | 1 | `sanctuary` |
| `isDamaged → damage` | 1 | `warding-bond` |
| `isDamaged → remove` | 23 | `animal-friendship`, `armor-of-agathys`, `avenging-angel`, `calm-emotions`, `channel-divinity`, `channel-divinity-cleric`, … |
| `isDamaged → resave` | 6 | `dominate-beast`, `dominate-monster`, `dominate-person`, `hideous-laughter`, `symbiotic-being`, `tashas-hideous-laughter` |
| `isDamaged → use` | 5 | `absorb-elements`, `hellish-rebuke`, `mist-walker`, `retaliation`, `wrath-of-the-wild` |
| `isHit → damage` | 4 | `armor-of-agathys`, `avenger-spirit`, `corrosive-form`, `fire-shield` |
| `isHit → halve` | 3 | `sentinel-at-deaths-door`, `toxic-escape`, `uncanny-dodge` |
| `isHit → miss` | 1 | `illusory-self` |
| `isHit → penalty` | 4 | `cutting-words`, `gathered-whispers`, `parry`, `quarterstaff-of-the-acrobat` |
| `isHit → reduce` | 5 | `deflect-blow`, `gloves-of-missile-snaring`, `parry-maneuver`, `psionic-power`, `stones-endurance` |
| `isHit → save` | 1 | `holy-aura` |
| `isHit → uncrit` | 1 | `sentinel-at-deaths-door` |
| `isHit → use` | 14 | `cutting-words`, `deflect-blow`, `gathered-whispers`, `gloves-of-missile-snaring`, `illusory-self`, `parry`, … |
| `isMissed → use` | 1 | `riposte` |
| `isTargeted → cancel` | 2 | `rod-of-absorption`, `staff-of-the-magi` |
| `isTargeted → use` | 3 | `rod-of-absorption`, `shield`, `staff-of-the-magi` |
| `moves → replay` | 1 | `spike-growth` |
| `movesWillingly → damage` | 1 | `booming-blade` |
| `movesWillingly → remove` | 1 | `booming-blade` |
| `preAttackRoll → advantage` | 21 | `assassinate`, `avenging-angel`, `distracting-strike`, `faerie-fire`, `feinting-attack`, `foresight`, … |
| `preAttackRoll → attackBonus` | 1 | `blade-ward` |
| `preAttackRoll → consume` | 6 | `distracting-strike`, `feinting-attack`, `guiding-bolt`, `ray-of-enfeeblement`, `steady-aim`, `vicious-mockery` |
| `preAttackRoll → disadvantage` | 31 | `bestow-curse`, `blur`, `cloak-of-displacement`, `compelled-duel`, `demon-armor-enchanted`, `dispel-evil-and-good`, … |
| `preDamageRoll → damage` | 24 | `ancient-might`, `bestow-curse`, `booming-blade`, `bracers-of-archery`, `circle-of-mortality`, `divine-fury`, … |
| `savedSave → mark` | 1 | `eyebite` |
| `savedSave → move` | 1 | `bead-of-force` |
| `startOfTurn → damage` | 12 | `air-element`, `aura-of-life`, `burnt-othur-fumes`, `earth-element`, `ensnaring-strike`, `fire-element`, … |
| `startOfTurn → resave` | 7 | `air-element`, `bestow-curse`, `burnt-othur-fumes`, `earth-element`, `fire-element`, `searing-smite`, … |
| `turnEnd → replay` | 2 | `gust-of-wind`, `hunger-of-hadar` |
| `turnStart → replay` | 2 | `hunger-of-hadar`, `stinking-cloud` |

## Merging layers

An item's effective entry is built from layers, the later one winning: text read from an NPC feature, enchantment, shipped
content, tables registered by other modules (`api.content.register`, in registration order), world override, the item's own
flags. Layers are not merged "key by key" in one way: each key has its strategy (`core/content/merge.mjs`, `MERGE`).

**Replaced whole** (278 keys): every key not listed below. The upper layer's value stands alone — a table that declares
`dataFixes` or `spellFixes` under an identifier removes the ones shipped for it.

| Strategy | What the upper layer does | Keys |
|---|---|---|
| `copy` | an object replaced whole | `afterSneak`, `afterUse`, `chosenOrigin`, `commandStrike`, `commands`, `contest`, `counter`, `difficultTerrain`, `duringRage`, `escapeCheck`, `grappleSize`, `healPool`, `lastStand`, `lifesteal`, `maxDamage`, `mount`, `onNatural1`, `pendingDie`, `reactions`, `rerollInitiative`, `rolledAc`, `searchBonus`, `spellsInAttack`, `storm`, `swapPlaces`, `sweep`, `weaponDamageTypes`, `weaponFocus`, `zoneEnd` |
| `deep` | a nested object replaced whole | `afterCast`, `afterTeleport`, `atZero`, `casterPulse`, `effectStatuses`, `onSummon`, `selfZone`, `summonZone` |
| `list` | a list replaced whole | `absorbsDamage`, `breaksOn`, `cures`, `curesAll`, `dropsEffects`, `grantsConditionImmunities`, `noDamage`, `orders`, `regainOnShortRest`, `saveAdvantage`, `savedEffects` |
| `shallow` | an object merged field by field: the fields the upper layer names replace the lower layer's, the others stay | `absorb`, `actionEnds`, `atTurnStart`, `aura`, `basicActions`, `bolt`, `bonusAttack`, `breaksOnActivity`, `burst`, `changesForm`, `choice`, `cunningStrikes`, `damageShield`, `discharge`, `drawsOnEnd`, `effectChanges`, `effectDurations`, `effectEnds`, `effectThen`, `emanation`, `empower`, `endActivity`, `endsWhen`, `failMargins`, `grapples`, `hitDiceHeal`, `hpCost`, `leap`, `light`, `lineDash`, `movable`, `onFell`, `onHit`, `pact`, `projectiles`, `ranges`, `resize`, `saveDamage`, `secondPhase`, `sneakBonus`, `summon`, `targets`, `teleport`, `tether`, `usageLimits` |
| `trace` | an object merged field by field, or a plain value that replaces it | `trace` |
| `triggers` | the list of declarations replaced whole (a single declaration counts as a list of one) | `triggers` |

## Recognizing an item, citing its activities

The same spell or feature does not always arrive with the same data: an importer, a homebrew copy or a third-party compendium
may give it another identifier, and gives its activities and effects other document ids. Two tools keep one rule working on all
of them.

### Aliases

`api.content.register(source, table, { aliases })`, `aliases: { "foreign-identifier": "engine-identifier" }`. An item whose
identifier (its own, its compendium source's, or the one read from its name) is a registered alias is read under the engine
identifier, with every rule declared there. `api.content.identifierOf(item)` then returns `from: "alias"` and the foreign
identifier in `alias`; `api.content.verdict(item)` shows both. `api.content.validateAliases(aliases)` returns the errors of a
table, `api.content.aliases()` lists what is registered.

- An alias is followed once: the target of an alias is never itself looked up as an alias, and a table that chains two is refused.
- An identifier the engine ships content for cannot be an alias: it belongs to the item that carries it.
- A registered source (`sources`, an exact document id) is read before any alias.
- Two tables giving one foreign identifier two targets: the table registered last wins. The result of `register` lists them in
  `aliasConflicts`.
- An alias whose target has no content yet is kept (the content may be registered later, or the engine may handle that identifier
  in code). The result of `register` lists them in `aliasesWithoutContent`.
- Aliases follow their table: registering the source again replaces them, `unregister` removes them.

### Role selectors

> **Not final.** This grammar will change before it is released: a selector will designate first by the data of the activity or
> effect (a save ability, a damage type, an attack kind, a status), a selector that matches several activities without a rank will
> designate nothing instead of the first one, and names will be discouraged. Do not ship content that relies on the forms below yet.

Wherever an entry takes the 16-character id of an activity or an effect of the item — as a value, in a list or as a key
(`usageLimits`, `ranges`, `effectChanges`…) — it also takes a selector, turned into the item's real id when the entry is read for
that item:

| Selector | Designates |
|---|---|
| `@save` | the item's only save activity (any activity type: `attack`, `cast`, `check`, `damage`, `enchant`, `forward`, `heal`, `order`, `save`, `summon`, `transform`, `utility`; `@any`: any type) |
| `@save:wis` | its only Wisdom save activity |
| `@damage:fire`, `@attack:ranged`, `@attack:spell` | its only activity dealing Fire damage, its only ranged attack, its only spell attack |
| `@effect:restrained` | its only effect that carries the Restrained status |
| `@save:wis/effect`, `@save/effect:prone` | the only effect its Wisdom save applies; the effect with Prone that its save applies |
| `@save:wis:2` | its second Wisdom save activity (a rank, always last: the last resort) |
| `@save:on-a-failed-save` | the save activity of that name, in kebab-case |

**Which form to prefer.** Data first: a word after the head is what the activity or the effect must show — a save or check
ability (`str`…`cha`), a damage or healing type (`fire`, `healing`, `temphp`…), an attack kind (`melee`, `ranged`) or classification
(`weapon`, `spell`, `unarmed`), a status id for an effect (`prone`, `restrained`…). Several words must all hold (`@any:fire:ranged`).
A rank is the last resort: two tools do not always order or count activities alike, and an update that adds one shifts every
rank after it. A name is weaker still: names change with the language (Babele translates them) and from one tool to another.

**Fail closed.** Without a rank, a selector designates something only when exactly one activity (or effect) matches. Zero or
several: it designates nothing — never a guess. A rank picks the n-th of what matches, in the order the item sheet shows (`sort`,
then the order of the data).

- A selector that designates nothing never fails in play and never applies half a rule: in `triggers`, the declaration that
  cites it is left out; as a direct key of a map, that pair only; anywhere else, the whole entry key. `api.content.verdict(item)`
  lists them in `unresolved`, with why: `none` (nothing matches) or `several` (more than one, and no rank).
- `api.content.verdict(item).selectors` lists each selector that resolved, with the id it designates on this item.
- In a map, a written id wins over a selector that resolves to the same id.
- Each table is resolved against the item before the layers are merged, so a selector and an id that designate the same activity
  merge as one. World overrides and item flags take selectors too.
- A string that is exactly a selector is read as one wherever it stands in an entry.
- Shipped content keeps citing ids: they are the ids of the official documents, and nothing changes for them. Where a role
  selector can stand in for one safely, it is added beside it as a fallback (`roles`, below).

#### Role fallbacks (`roles`)

An entry may add `roles: { "<activity or effect id>": "<selector>" }` beside its rule, whose body keeps citing ids. It is how a
shipped rule reaches a copy of the same item that another tool brought with other ids (an importer, a home copy):

- **The id first.** When the item carries every id of `roles`, the entry is read exactly as written, and no selector is resolved.
- **Only when an id is missing** is its selector read, **all or nothing**: every missing id must designate exactly one activity or
  effect, one the entry does not cite already and no other fallback took; then the missing ids are replaced by those, as values and
  as map keys (`dataFixes` aside). If one of them does not resolve, the entry is read as written.
- A fallback takes no rank (refused by validation): on another layout a rank would pick the wrong activity silently.
- `api.content.verdict(item).roles` says, for each id, which of the two designated it: `via: "id"`, `"selector"` (with `to`, the
  id on this item), or `"none"` (with `reason`: `none`, `several`, `taken`, or `blocked` when another missing id did not resolve).
- The shipped fallbacks live in `module/scripts/content/roles.mjs`, generated and proved against the official items by
  `node tools/roles.mjs <Foundry Data> --family <family>` (`--check`: every shipped fallback still holds).
