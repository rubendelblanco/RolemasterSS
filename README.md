# Rolemaster Standard System (RMSS) for Foundry VTT

System for playing **Rolemaster Standard System** in Foundry Virtual Tabletop. Based on the [original repository by Cynicide](https://github.com/Cynicide/RMSS-FoundryVTT).

## Requirements

- **Foundry VTT** v13+
- **socketlib** (required module)

## Installation

1. Install [socketlib](https://github.com/farling42/foundryvtt-socketlib) from the module directory.
2. Install RMSS as a system from the manifest URL or by copying the folder to `Data/systems/rmss`.

## Features

### Characters and actors

- **Character sheet (PC)**: stats, armor, weapons, skills, spells, inventory, experience.
- **NPC sheet** and **creature sheet** with attacks and attack tables.
- Races and professions as draggable items.
- Level-up system with skill development.

### Skills

- Skill categories with configurable progression.
- Skills with ranks, category bonus, and designations (Occupational, Everyman, Restricted).
- Skill maneuvers with Static Maneuver table and unified penalties (hits taken, bleeding, stunned, wounds).
- Each skill has an editable **slug**: a short English name such as `tracking`, the same in any language (empty = made
  from the name). It is the identity that effects aimed at one skill will use.

### Spells

- **Spell lists** (open, closed, base) organized by realm (Essence, Channeling, Mentalism and Arcane).
- **Force (F)**: Basic Spell Attack Table, RR per target, chat with targets and RR to beat.
- **Base Elemental (BE)**: attack tables (bola, fire_ball, fire_bolt, etc.), attack confirmation to GM.
- **Directed Elemental (DE)**: bolt tables, directed spell skill, flow similar to BE.
- **Static Maneuver (E, P, U, I)**: static maneuver table.
- Casting options (hands, voice, preparation) and automatic penalties.
- Spell failure table on fumbles.
- **Manual fumbles**: the RMSS Effects popup (token HUD skull button) has a Fumble tab, open to every user, to roll a weapon
  fumble (pick one of the character's weapons or a weapon type) or a spell failure (spell family, severity, casting modifiers)
  on purpose, rolling the dice or typing the result. The card goes to the chat.
- Per-spell macros with access to `spellContext` (RR, targets and tags) for Force spells.
- **Spell tags**: every spell carries tags (`spell`, its realm, and for bolts and balls `elemental` and its element) plus
  the ones written on the spell. Effects match against them: see [Effects](#effects).

### Combat

- Attack tables by weapon (melee, missile, bolt, ball).
- Critical resolution (slash, krush, puncture, heat, cold, electricity, etc.).
- Weapon **Slaying** property (multi-tag, e.g. "orc slayer"): when a weapon's Slaying tag(s)
  match a target npc/creature's Creature tags, the critical confirmation dialog auto-selects
  the Superlarge critical table and the Slaying column — regardless of the target's own
  Critical Table setting (Normal/Large/Superlarge).
- Automatic effects: Stunned, Bleeding, Penalty.
- Attack confirmation to GM (socket) for player attacks.
- **Parry**: a combatant reserves part of their OB to parry (combat tracker button, or
  `game.rmss.openParryDialog(actor)`), always 1 OB = 1 DB. One-handed weapons can reserve up to
  100 % of the OB; two-handed and pole weapons up to 50 %; creature attacks have their own limit
  (100 or 50 %); being Stunned caps it at 50 % too (the caps don't stack). The reserved OB comes off
  the combatant's attacks, and the defense is added automatically to the **one frontal melee attack**
  they suffer next (never missiles, thrown weapons or spells). The reservation is a standing stance: it
  keeps costing that OB every round and is re-armed when the combatant's turn starts, until they change
  or release it (a player can't lower or release it until they have attacked once with it on; the GM
  always can). So nobody forgets it, the owner gets a whispered card with a "Change or release" button
  when their turn starts, and the token carries a "Parry +N" shield icon (dimmed once the defense is spent).
  A "must parry" critical (`P` with rounds and an optional value) creates its own "Parry" effect: while any is
  active the victim must keep at least half their OB reserved (house rule: the manual only asks for 1 point, which
  makes the effect meaningless; it can't be released), and the values add up as a
  penalty on all their attacks; each effect expires on its own.
- **Parry safety switch** (system setting "Parry rules"): *Automatic* (default), *Manual* (the reservation, tracker
  badge, token icon and cards work as a record, but the attack dialog is not pre-filled and "must parry" criticals force
  nothing and add no penalty) or *Off* (no parry features, and shields count regardless of facing, as before).
- **Shield**: its DB bonus only counts against frontal attacks; the attack confirmation takes it out
  of the defender's DB for flank and rear attacks (and follows the facing selector live).
- Initiative and combat tracker.
- **Movement in combat**: each combatant spends their remaining Movement Rate as the token moves, using the route
  cost Foundry measures. Draw a Region with the **Increase Movement Cost** behavior (set the multiplier for
  walking) over rough terrain and only the stretches that cross it cost more: 15 ft of open ground plus 10 ft at
  x2 spends 35 ft. A move that costs more than what is left is refused; pushes, teleports and undoing a move
  cost nothing.

### Effects

Everything the system puts on an actor as an ActiveEffect by itself (Stunned, Bleeding, Penalty, Parry, No parry, Bonus,
Dying, Dead, Unconscious, the parry stance icon and the fasting Penalty) is defined once in an **effect catalog**,
`module/effects/effect_catalog.js`: its name, icon, kind of duration, and whether its rounds count down at the end of
the owner's turn. The rest of the code asks the catalog for the effect data (`buildEffectData`) instead of writing the
object where it is needed, so a new effect the system creates on its own belongs there.

#### Conditional modifiers

An effect that adds a number to something **only against some kinds of attack**, so spells like Cold Resistance,
Protection from Elements or Holy Attack need no code of their own. A modifier is `{ target, value, versus }`:

```js
{ target: "db", value: 5,  versus: ["spell", "elemental"] }  // +5 DB against elemental spell attacks
{ target: "rr", value: 5,  versus: ["spell"] }               // +5 to resistance rolls against spells
{ target: "ob", value: 15, versus: ["weapon"] }              // +15 to its own weapon attacks
```

They live in `flags.rmss.modifiers` of an ActiveEffect; create one from a macro with
[`game.rmss.effects.applyConditionalModifier`](#macro-helpers). `versus` is a list of tags and the modifier counts when the
attack (or the roll) carries **all** of them; an empty list means always, and "or" is written as two modifiers.

| Target | Where it counts |
|---|---|
| `db` | The defender's DB in the attack confirmation, for weapon attacks and for elemental spell attacks (bolts and balls) |
| `ob` | The "Others" field of the attack confirmation, for the holder's weapon and spell attacks |
| `rr` | The resistance roll dropdown (by what the category resists; the label says when effects are in the total) and `game.rmss.rollResistance` (with the spell's `tags`) |

They do not change the numbers on the character sheet. A modifier lasts a number of `seconds` of game time or of `rounds`;
rounds count down when the owner's turn ends in combat, and either way it stops counting as soon as it runs out.
(The older `flags.rmss.elementalDefenseBonus` is still read as +N DB against elemental spell attacks.)

Tags are in English and always lower case:

| What carries them | Tags |
|---|---|
| An attack with a weapon (or a creature's natural attack) | `weapon`, and `melee` or `missile` (missile and thrown weapons) |
| An elemental spell attack (BE, DE, or any spell with an attack table) | `spell`, `elemental`, and the element its attack table names: `fire`/`heat`, `ice`/`cold`, `electricity`, `water` (a table called `cold_bolt` counts as ice) |
| A spell, by the realm it is cast from | `spell`, plus `essence`, `channeling`, `mentalism` or `arcane` (a hybrid list gives both) |
| A resistance roll category | The magic ones: `spell` and their realm(s). The others: `poison`, `disease`, `fear` |
| Written on the spell (`system.spell_tags`) | Anything: `charm`, `illusion`, `cold`... |

Elements known by two names are paired: writing `ice` on a spell also gives it `cold` and the other way round, and the
same with `fire` and `heat`, so an effect that names either one covers the spell.

#### Spell tags

A spell's tags are the ones the system derives (above) plus the ones written on it. Write them in the **Tags** section of
the spell sheet; `CONFIG.rmss.spell_tag_types` offers suggestions, but any tag can be written. A Force spell with targets
hands them to its macro as `spellContext.tags`. In every tag field (item tags, container allowed tags, creature tags,
slaying and spell tags), picking a suggestion from the list adds the tag without pressing Enter.

### Items

- Weapons, armor, transport, herbs/poisons.
- **Special ammunition** (items tagged `arrow`/`bolt`/`bullet`): besides the attack bonus, ammo can carry an extra
  critical (e.g. fire arrows), Increased Critical, bleeding, and the magical/holy/unholy/slaying properties, applied to the
  shot made with it. If the ammo has a macro it replaces the bow's macro for that shot; either macro now runs once the
  shot is confirmed (and receives `weapon`, `ammo`, `target` and `targets` besides the usual variables).
- Containers with capacity.
- Currency system (mithril, platinum, gold, silver, etc.).

### Other

- **Languages**: English and Spanish.
- **Unit tests** (Jest) with GitHub Actions pipeline.
- **Embedded macros** in items with integrated editor.

## Scripting API

`game.rmss` exposes a small API for macros and scene triggers to talk to the system without
reaching into internal classes.

### Traps and hazards

For traps and hazards driven by scene triggers (native Region Behavior "Execute Script",
Monk's Active Tiles, a macro...), `game.rmss` exposes two functions that reuse the normal
combat resolution (GM confirmation, chat cards, etc.) instead of duplicating it:

- **`game.rmss.triggerTrapAttack(trapActorId, target, weaponItemId?)`** — full attack: rolls
  on the attack table and resolves the critical as usual (Slaying included). `trapActorId` is
  a hidden npc/creature actor representing the trap; its attack is whatever it has equipped
  (a `weapon` item) or, for a `creature` actor, its natural `creature_attack` (no equipped
  flag needed). `target` is the token that triggered the trap (a Token/TokenDocument, or its
  id as a string). Pass `weaponItemId` to pick a specific attack when the trap actor has more
  than one.

  ```js
  // Region Behavior "Execute Script" (or Monk's Active Tiles), token = the token that entered
  await game.rmss.triggerTrapAttack("<trapActorId>", token);
  ```

- **`game.rmss.triggerTrapCritical(target, { severity, critType, damage, modifier, trapActorId })`**
  — fires a critical directly, with no attack roll: rolls 1d100 on the given critical table and
  applies it (hit points, chat card, effects), the same as the GM's manual "Effects" button on
  the token HUD. `severity` is a letter A–E, `critType` any code from
  `CONFIG.rmss.criticalDictionary` (`S`, `K`, `P`, `U`, `G`, `T`, `heat`, `cold`, ...). Does not
  support the large-creature subtypes (magic/mithril/holy/slaying) — use `triggerTrapAttack`
  for those.

  ```js
  await game.rmss.triggerTrapCritical(token, { severity: "C", critType: "P", damage: 15 });
  ```

Both resolve the triggering token's actor and skip already-defeated targets; look up the
token variable your trigger module provides (e.g. Monk's Active Tiles exposes it as `token`
and inside `args[0].token`).

### Macro helpers

General-purpose helpers meant for macros (hotbar buttons, item macros, etc.):

- **`game.rmss.getActorSex(actor)`** — normalized sex ("male"/"female"/"other") for any actor
  type (character, npc, creature).

- **`game.rmss.castSpellFromHotbar(actorId, itemId)`** — cast a spell from a hotbar macro
  (routes to the Force/BE/DE/instant service based on the spell, same as casting it from the
  character sheet). Use this instead of calling `spell.use()` directly so targeting context is
  set up correctly for Force spells.

  ```js
  await game.rmss.castSpellFromHotbar(actor.id, "<spellItemId>");
  ```

- **`game.rmss.createProfession(professionKey, options?)`** — create a profession item from
  the built-in profession data (`options.openSheet` to open its sheet after creating it).
  Returns the created `Item`, or `null` if `professionKey` isn't recognized.

  ```js
  await game.rmss.createProfession("Cleric");
  ```

- **`game.rmss.createProfessionDialog()`** — same as above, but shows a dialog to pick the
  profession first.

- **`game.rmss.applySpellHealHits(options)`** — heal hit points on 1–`maxTargets` targeted
  tokens as GM (for healing-spell macros).

  ```js
  await game.rmss.applySpellHealHits({ amountPerTarget: 20, maxTargets: 1 });
  ```

- **`game.rmss.findAmmoStacksOnActor(actorId, ammoTag)`** — ammo item stacks on an actor
  matching a tag from `CONFIG.rmss.ammunition_types` (e.g. `"arrow"`) with quantity > 0.

- **`game.rmss.findAmmoStacksForWeapon(actorId, weaponItemId)`** — same, but resolved from a
  specific missile weapon's own `system.ammoType` instead of a tag you pick yourself.

- **`game.rmss.rollResistance({ target, attackerLevel, defenderLevel?, modifier?, category?, tags?, rrTarget?, silent? })`** — rolls
  a Resistance Roll against `target` (a Token/TokenDocument, or its id) and returns
  `{ success, finalRoll, rrTarget }` immediately, so a spell/item macro can branch on the
  outcome. `defenderLevel` defaults to the target's own actor level if omitted. Posts the same
  RR result card to chat as the Token HUD's Effects popup. `category` (a resistance of the character sheet,
  e.g. `"essence"`) adds the target's own bonus for it; `tags` (use `spellContext.tags` in a Force spell macro)
  adds what the target's [conditional modifiers](#conditional-modifiers) give against that kind of spell;
  `rrTarget` replaces the number worked out from the levels (e.g. `spellContext.targetRRs[i].finalRR`);
  `silent: true` skips the per-roll card.

  ```js
  for (const target of Array.from(game.user.targets)) {
    const { success } = await game.rmss.rollResistance({
      target,
      attackerLevel: actor.system.attributes.level.value
    });
    if (success) { /* target resisted */ } else { /* effect takes hold */ }
  }
  ```

- **`game.rmss.effects.applyConditionalModifier(actors, { name, modifiers, seconds | rounds, description?, img?, replaceKey?, origin? })`**
  — puts a [conditional modifier](#conditional-modifiers) effect on one or more actors (Actors, Tokens, or an array of
  them) and returns `{ applied, failed }` (actor uuids). The actors the user can write to get it directly; for the rest a
  GM client does it, so a player can buff an ally without the GM doing anything, as long as a GM is connected.
  `replaceKey` replaces the effect with that key the actor already has instead of stacking a second one (for instance
  `` `prayer:${actor.uuid}` ``). It throws, before touching anybody, if the modifiers or the duration are not valid.

  ```js
  await game.rmss.effects.applyConditionalModifier(allies, {
    name: "Prayer of Protection",
    modifiers: [
      { target: "db", value: 5, versus: ["spell", "elemental"] },
      { target: "rr", value: 5, versus: ["spell"] }
    ],
    seconds: casterLevel * 60,
    replaceKey: `prayer-of-protection:${actor.uuid}`
  });
  ```

- **`game.rmss.applyEffectsAsGM({ actorUuids, effectData, replaceKey? })`** — the lower level of the one above: creates (or,
  with `replaceKey`, replaces) one ActiveEffect on every actor through a GM client, for effect data built by hand. Returns
  `{ applied, failed }`.

- **`game.rmss.scheduleDelayedAction({ combat?, roundsFromNow?, atRound?, command, context? })`**
  — schedules `command` (a JS code string, same as an item macro) to run automatically once
  combat reaches a future round — for spells with a casting delay (e.g. a 2-round summon:
  place a marker on round 1, the creature appears on its own when round 2 begins). Stored on
  the Combat document, so it survives a reload/disconnect and is cleaned up when the encounter
  ends. `context` is a plain-data object passed into `command` as the `context` argument;
  `game`/`canvas`/`ui`/etc. are available as usual globals. Returns the pending action's id —
  pass it to `game.rmss.cancelDelayedAction(id)` if the caster gets interrupted first.

  ```js
  await game.rmss.scheduleDelayedAction({
    roundsFromNow: 1,
    context: { x: token.x, y: token.y, elementalActorId: "<id>" },
    command: `
      const elemental = game.actors.get(context.elementalActorId);
      const tokenDoc = await elemental.getTokenDocument({ x: context.x, y: context.y });
      await canvas.scene.createEmbeddedDocuments("Token", [tokenDoc.toObject()]);
    `
  });
  ```

### Macros on combat events

The system can run a world macro when something happens in combat, without knowing anything about animations or modules. Set the macro's UUID (right-click the macro > Copy UUID) in the system settings; empty means nothing runs.

| Event | Setting | When |
|---|---|---|
| Missed melee attack | `macroOnMeleeMiss` | A melee attack (not missile) deals no damage and no critical |

The macro runs on the GM's client with `actor`, `token` (attacker), `target` (defender), `targets`, `weapon` and `event`. These names are function parameters, so don't redeclare them with `const`/`let` (use `typeof target !== "undefined"` to fall back to `game.user.targets` when the macro is also run by hand).

## Development

```bash
npm install
npm test          # Run tests
npm run test:watch
```

## Credits

- [Cynicide](https://github.com/Cynicide) — Original project
- [Ruben Rey](https://github.com/rubendelblanco)
- [Marcos Sanchez](https://github.com/sonirico)
