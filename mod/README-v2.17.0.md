# Item Repair Hub v2.17.0
By DaggerHashimoto. Renewal and pre-renewal. Needs Ragnarok Offline 1.8.9 or newer. GPL-3.0-or-later; keep the asset notices.

1. In game, open **Item Repairs**: the IRH badge left of the RODEX icon, or Escape menu → Item Repairs.
2. **Add items:** find an item, then choose its classes, transfer rules, skills, autocasts or equip level.
3. Click **Save & apply live**. It works at once and stays after restarts. Gear you already wear follows new class rules after you change maps or put it on again.

Your items are saved in the game client, not in the mod folder, so updating the mod keeps them. After updating from a
version that had Save & Export, click **Put all saved items in game** once.

Changes apply to everyone on the same server. About 1 in 100 weapons and armor have scripts that do more than give
bonuses (healing, transforming): their skills, autocasts and equip level can't be changed while the game runs, their
classes and transfer rules can.

---

Everything below is the history of older versions. Save & Export and the World Sync Extras switch are gone since v2.16.0.

## v2.5.0 test update
Choose Blitz Beat, enable Manual use or Attack autocast, then optionally check **Keep a falcon visible while equipped**. Save & Export, replace the mod and restart/relog. The visible falcon is checked about every 1.5 seconds. This supplies temporary Falconry and replaces the item script, so other item-script mods can conflict. It does not waive other skill requirements. A falcon already present is left alone; wargs and mounts prevent the borrowed falcon. Turn this option off, export/apply and log in once before uninstalling the mod to clear a borrowed falcon. Live rendering, combat and lifecycle checks remain pending.

App 1.7.5 review: regional Jobs mappings updated from rAthena PR84 (16 changed rows). Other item data remains the 1.7.4 snapshot, skills remain1.7.0; a complete live1.7.5 database comparison is pending. New GRF browser and combat:damage event do not require changes to this editor or Companion Living Style. Permission fixes and custom effects remain distinct. No broad update of unrelated mods is claimed.

# Item Repair Hub v2.5.0 — in-game test build
By DaggerHashimoto. Renewal; official app 1.7.4 or newer. GPL-3.0-or-later; preserve existing asset notices.

Open **Item Repairs** in game: the IRH badge left of the RODEX icon, or Escape menu → Item Repairs. Add an equipment item, then use Classes, Transfer or Skills.

- Up to **three custom skills** per equipment item. Enable Manual use, Attack autocast, or both for each.
- Each slot has its own level, chance, target, attack type and minimum refine. Any refine has no refine restriction. The refine threshold applies to manual use and autocast for that slot.
- Custom autocasts roll independently on successful normal attacks. Skill restrictions, resources and server delays still apply; independent rolls do not guarantee simultaneous successful casts.
- Minimum equip level: Keep original or 1–275, within the item's existing maximum.
- Consumables remain transfer-only. Old single-skill choices become slot 1.
- Shadow equipment refine conditions are not yet supported by the equipment reader.

## Original refine autocasts — opt-in testing
Agni Sword (500118) and Dark Chaser Boots (470349) have a separate **Restore original refine autocasts (test)** switch. It is off by default and does not consume custom skill slots. Do not enable alongside another mod that supplies the same effects.

Agni: +12 melee normal hits roll 50%, then choose Fire Bolt 10 or Magnum Break 10 with equal probability.
Dark Chaser: physical hits at +9 roll 10% then choose Judex 7 or Genesis Ray 7 equally; +10 rolls From the Abyss 4 at 10%; +11 rolls the four elemental summons together at 30% and Tetra Vortex 10 separately at 10%. The old melee-only From the Abyss script rule is removed to avoid doubling it. This replaces the item Script with the bundled baseline. Other script mods may conflict.

These rules implement an explicit interpretation of the descriptions' alternative-skill and grouped-summon wording; exact iRO probability grouping has not been independently established. Tetra Vortex retains server prerequisites. These are autocast repairs, not a claim to restore every bonus, grade or card-combo effect. In-game combat verification remains required.
References: https://www.divine-pride.net/database/item/500118 and https://www.divine-pride.net/database/item/470349

## Save and apply
Save & Export, close the editor, extract the ZIP, replace the installed item-repair-hub folder, then Apply & restart in the app. Browser download settings determine the ZIP location. Direct folder overwriting is not supported.

Back up personal exports before upgrading. The existing editor-draft-v2.3.0 preference key is retained; a newer saved draft takes precedence over the packaged seed. Re-export from the new editor to keep new features. Preserve an app-created .source.json for Find Mods update tracking.

## Data and compatibility
The item baseline was refreshed from all five official Renewal tables in the running 1.7.4 server: 32,181 items. Personal mod imports are excluded. Skills remain the labelled 1.7.0 catalog; passive and unavailable skills cannot be selected. Manual grants and Dark Chaser repair replace an item script, so check other mods.
World Sync Extras v2.1.5 compatibility retains Skills while suppressing class, transfer and level overrides for its overlapping items. It is a manual setting, not automatic mod detection.

The entire-database structural comparison is complete; the entire-database regional-description/effects audit is NOT complete. This release must not be advertised as fixing all items.

## Validation
Compiler tests, simulated real-backend save/export and draft migration, isolated browser interaction/download and generated Lua execution with mocked server actions pass. These do not replace live combat verification. No automatic server restart.


## v2.5.0: iRO effect repairs

New built-in repairs for 18 items, behind one Mod Settings switch, "iRO effect repairs" (on by default).
They follow the official iRO item descriptions (iRO client itemInfo and Divine Pride iRO-English), checked
against the 1.7.4 server scripts, upstream rAthena and the app's rAthena fork, none of which had these effects.

- **Future Wolf King Hat** (401012): Adds the missing +11, +12 and +13 bonuses and autocasts.
- **Blighted Skullcap** (401544): Adds the missing +11, +12, +13 and +15 bonuses, cooldowns and autocasts.
- **Saint Knight Armor** (450442): Adds the class skills, +10 Tuna Belly autocast and +13 skill damage.
- **Dark Apostate Armor** (450444): Adds the Acolyte-class skills, +10 Tuna Belly autocast and +11 skill damage.
- **Stormy December** (450601): Adds the +12, +13 and +14 cooldowns and chain autocasts.
- **November Rain Robe** (450566): Adds the +13 and +14 Crystal Rain autocasts.
- **Iron Will** (450464): Adds the missing +11, +13 and +14 bonuses.
- **Spin Ball** (491013): Adds the +12 and +13 autocasts and fixes the +7 After Cast Delay.
- **Robotic Valkyrie Hairband** (400948): Adds the +9, +12 and +13 bonuses and fixes the Merchant-class bonus.
- **Legendary Stone Shield** (460130): Adds the per-refine stats and the +12, +13 and +14 bonuses.
- **Thundershell Ward** (460136): Adds the Base Level effects and the +12 autocasts.
- **Agni Sword** (500118): Adds the Base Level effects and the +12 autocasts.
- **Dark Chaser Boots** (470349): Adds the missing +9 and +11 autocasts; +10 now works for ranged attacks too.
- **Starry Sky Twin Prime** (470180): Uses iRO refine tiers (+10/+12/+14) and per-refine bonuses.
- **Kshatra Vairya** (470312): Moves the refine tiers to iRO's +10/+11/+12/+13.
- **Save the King** (13465): Adds MATK +130 and the +11/+12 tiers; heal tiers move to +9/+10.
- **Squirrel Ear Hat** (19140): Moves the refine tiers to iRO's +10/+11/+12.
- **Brilliant** (450247): Uses iRO tiers (+7/+9/+11) and adds the +12 and +13 bonuses.

- **Cocytus Armor**: the +12 Cold Bolt and Storm Gust autocasts are now plain item bonuses (20% each, rolled separately); the Lua hook is removed.

"X or Y" autocasts roll each skill separately at the described chance, so both can trigger on one hit.
Starry Sky Twin Prime, Kshatra Vairya, Save the King, Squirrel Ear Hat, Brilliant use iRO's refine levels, which are higher than before, so lower refines get weaker.

**Turning off one item:** the app allows at most 40 mod settings, so these repairs share one switch. To skip a
single item, open Item Repairs in game, add the item under Add items, choose Remove item, then Save & Export.
Removing an item drops every built-in repair for it (including class and transfer repairs) from the export.

The old "Restore the item's built-in refine skill effects (test)" option is gone; Agni Sword and Dark Chaser Boots
are covered by the new switch. Grade bonuses and set bonuses are not part of these repairs. Live combat has not
been tested for this release.


## v2.6.0: Live changes

A third tab, **Live changes**, applies your saved item edits to the running game with no restart, from a
normal player account. Pick an item and click **Apply now** (or **Apply all changes now**). Live changes
stay after restarts until you click **Undo live change**; removing an item from your collection undoes it.
After Save & Export, items that were already live are brought up to date automatically.

- Custom attack autocasts are now item bonuses instead of Lua, so they apply live too. Each skill still rolls
  on its own, on normal attacks, at the chance you chose.
- Applied live: bonuses, skill grants, autocasts, refine conditions and the minimum equip level.
  Still needs Save & Export and a restart: class and transfer rules, and the visible falcon.
- Items whose original script uses commands other than bonuses (healing, statuses, set) can't be applied live.
- **Request limit:** the game client refuses a single request over 200 characters, so a script is sent in
  parts of at most 180 characters and joined again on the server.
- The live command (`@irhapply`) is open to every player account, so the server checks each script against an
  allow-list first: bonuses, temporary skill grants, refine and level checks, and `.@` variables only.

Fixes:
- The visible falcon NPC never loaded: it called `getoption()`, which this server does not have. It now uses
  `checkoption(...)`.
- With World Sync compatibility on, an empty Agni Sword layer was exported, and it blocked Eden Rework's own
  item changes. Layers left with no rows are no longer exported.


## v2.6.1: Live changes with worn gear and added stats

- **Scan my equipment** lists the gear you are wearing. Pick an item to see its current effects (your saved
  edit, if any, or its original), then add stats with the picker (STR, ATK, MATK %, ASPD, Max HP %, and more)
  or with advanced bonus lines. The preview reads like "Adding: STR +100, ATK +50". **Apply now** puts it live.
- Added stats are live only: they stay after restarts and are remembered on this PC, but they are not part of
  Save & Export, so friends who install your export do not get them.
- **Undo live change** puts back what the item has at server start: your saved edit, or its original effects.
  Live items you are not wearing are listed under "Other live items" so they can be undone.
- The live request limit still applies: at most 200 characters per request, so scripts are sent in 180-character parts.


## v2.7.0: more iRO repairs, description check, presets

### 14 more iRO effect repairs (32 in all)

On by default, behind the same Mod Settings switch, "iRO effect repairs". They follow the iRO item descriptions
(set and Grade bonuses are not included).

- **Mad Linker Glove** (490794): Adds the Base Level 99-or-below and 100-or-above effects.
- **Infinity Blade** (500005): Uses iRO tiers: Soul Destroyer Lv.5 and no size penalty at +11, ATK +20% at +12.
- **Thorn Armor** (450516): Adds Earth property, 30% reflect and the +13 Striking skill and buff.
- **Awakened Old King's Double Edge** (610029): Uses iRO tiers: extra skill damage at +11 and +13, penetration and cooldown at +14, capped at Base Lv 240.
- **Vayu Follower Bow** (700144): Adds the missing +13, +14 and +15 bonuses.
- **Poison Shoes** (470382): Adds per-refine stats, Meteor Assault scaling and +11 bonuses; class bonus only for Acolyte and Thief.
- **Purple Haze** (491057): Adds the HP drain, the Reproduce/Weapon Blocking buff, the +10 Poison Burst autocast and the when-hit Venom Swamp.
- **Blood Ruby Dagger** (510222): Adds the HP drain and the missing +12 stats and Crimson Rock autocast.
- **Mesarthim** (460079): Adds POW/SPL +15 and uses iRO tiers (+9 Ghost, +11 Poison resistance).
- **Royal Morroc Cape** (480597): Adds knockback immunity, the +9 and +12 damage and the +14 Dancing Knife autocast.
- **Howling Tiger Pajama** (450368): Adds the missing +10 and +12 bonuses.
- **Legendary Performer Manteau** (480455): Adds the Voice Lessons bonus and the +11 and +12 bonuses.
- **Boreas Wings** (480639): Adds the +10 Frost Diver autocast and the Base Level damage scaling.
- **Novice Follower Suit** (450536): Adds the Super/Hyper Novice bonus and the +14 Cart Tornado effects.

Infinity Blade, Awakened Old King's Double Edge and Mesarthim now use iRO's refine levels, which are higher than
before, so lower refines get weaker. To turn off one item only, add it under Add items, choose Remove item, then
Save & Export.

### Live changes

- **Scan my equipment** also reads each item's refine and cards (from any player account).
- **Current effects** read in plain English, worked out at your refine. Effects for a higher refine are dimmed.
  **Show script** still shows the raw script.
- **Description check** compares the in-game description with the script and lists what looks missing
  ("The description has a +11 refine effect, but the script never checks for +11"). It reads wording only, so
  treat every line as a lead. **Copy report** copies a short text to paste on Discord.
- **Presets**: save a set of stats under a name and add it to any worn item later. Presets stay on this PC.
- **Keep in my saved edit** adds the stats to the item's saved edit. They are then part of Save & Export, so
  friends who install your export get them too. Remove them again under Add items → the item → Skills.
- **Undo all live changes** puts every live item back (click twice to confirm).

### Interface

- Item icons from the game client in the lists (in game only).
- iRO effect repairs lists its items with a search box and a slot filter.
- A "What's new" panel at the top; close it and it stays closed until the next version.

### Skill tables

The mod now ships client skill rows only for skills the client lacks (Equip Switch, and the description
of Return To Lighthalzen). Earlier versions also replaced about 185 stock skill rows (Night Watch, Hyper Novice,
Sky Emperor, Soul Ascetic and more) with short stubs and empty skill-tree requirements while the mod was on.

### Known limits

- Live requests are at most 200 characters each (a game client limit), so scripts go in 180-character parts and
  a script may be at most 30 parts.
- The description check needs the editor opened in game, where the client provides the descriptions.


## v2.8.0: pre-renewal support

Item Repair Hub now installs in renewal and pre-renewal.

- **Works in both eras:** the in-game editor (Add items: class families, transfer rules, custom skills and
  autocasts, minimum equip level) and Live changes (scan, plain-English effects, description check, presets,
  Keep in my saved edit, Undo all).
- **Renewal only:** the built-in repairs (32 iRO effect repairs, Agni Sword, Cocytus Armor, All-in-One Buff
  Potion), World Sync Extras compatibility and the client skill-table rows. They are in the mod's `renewal/`
  folder, which the app reads only in renewal.
- Pre-renewal uses its own item list (6169 items) and skill list (767 selectable skills), from the
  app's rAthena fork (`db/pre-re`, commit 1b1b937). Skills that pre-renewal does not have cannot be chosen there.
- The editor asks the server which era is running once you are on a map. If it cannot tell, it says so and
  does not load, rather than guessing.
- **Each era has its own collection** (its own saved draft). One Save & Export carries both: the ZIP's
  `renewal/` and `pre-renewal/` folders each get that era's repairs. Your renewal collection from earlier
  versions is the renewal one.
- Live changes and presets are per era as well (pre-renewal has its own server database).
- In pre-renewal the Live changes stat picker leaves out trait stats (POW, STA, WIS, SPL, CON, CRT, P.ATK,
  S.MATK), which pre-renewal does not use.


## v2.8.1: custom skills on items with no script

Items with no script of their own (Main Gauche and over 4,000 other weapons and armor in renewal, 500+ in
pre-renewal) stopped Save & Export with "Missing baseline script for custom skills" once they had a custom
skill or autocast. They now start from an empty script. Only an item whose script the editor could not read at
all is still refused, with a message saying so.


## v2.8.2: support the author

If you enjoy this mod, you can [buy DaggerHashimoto a coffee](https://buymeacoffee.com/miisteryap). It is entirely optional. The button at the
top right of the editor opens the page, or copies the link where the app does not allow a new window. Its × hides
it until the next version.


## v2.9.0: 23 more iRO effect repairs (55 in all)

Renewal only. On by default, behind the same "iRO effect repairs" switch. They follow the iRO item descriptions (set
and Grade bonuses are not included).

- **Gate of Netherworld** (400101): Fixes the +7 and +9 bonuses, which never applied, and uses damage to all properties.
- **Bear Aimed Bag** (480417): Adds the Main Ranger bonus and the missing +12 and +13 effects.
- **Melody Wing** (480465): Adds the missing +7 SP reduction and +13 no size penalty.
- **Screaming Ghost Party** (450338): Adds the missing +12 and +13 bonuses.
- **Orc Ancestor Armor** (450374): Makes the size damage scale with First Faith Power at +12, and adds the +13 Rampage Blast damage.
- **Giant Shield** (460107): Adds the +9 cooldown and +11 delay, and moves critical damage to +11.
- **Archangel Aegis** (460118): Adds the missing +12 Tiger Cannon skill and cooldown.
- **Ignis Flame Guard** (460178): Adds the +9 cooldowns, the +11 HP and SP drain, and the +12 skill damage.
- **Ancient Royal Guard Greaves** (470352): Adds the per-3-refine, +10 and +11 bonuses, and moves Genesis Ray and Earth Drive damage to +13.
- **Constellation Blessing** (480527): Makes all stats and trait stats scale per refine, and adds the +11 and +12 bonuses.
- **Coatneis Knuckle** (560077): Adds indestructible, per-2-refine skill damage, and the missing +13 and +15 bonuses.
- **Kuraokami's Feather Robe** (15421): Uses iRO values: ASPD +1% per 2 refines, damage at +8 and +10.
- **Fairy of Eden** (20991): Uses iRO tiers: +9 stats and no knockback, +11 Energy Coat.
- **Authority Sandals** (22214): Uses iRO tiers: all stats +10 at +10 and +11.
- **Stylish Silent Shoes** (22244): Uses iRO tiers: Greed and damage at +10, more damage at +11.
- **Legacy of Wise One** (400287): Uses iRO effects: After Cast Delay -20%, +10 damage and player resist, +12 Max HP and SP.
- **Ghost Whisper** (400396): Uses iRO tiers: skill damage at +11 and +12, capped at Base Lv 210; delay capped at +12.
- **Awaking Bloom** (400566): Uses iRO tiers: +10 and +12.
- **Twinhead Dragon Mail** (450216): Uses iRO tiers: +9, +10 and +12.
- **Four of a Kind** (450226): Uses iRO tiers: +10, +11 and +12, with Neutral magic damage added.
- **Loud Park** (450258): Uses iRO effects: ASPD +10%, DEF from Deep Sleep Lullaby, kill recovery, Metallic Sound at +9 and +11.
- **Spenta Armaiti** (460057): Uses iRO tiers: Holy resistance at +9, Neutral at +11.
- **Gracies Aranea** (460074): Uses iRO tiers: movement speed at +11, fixed cast at +14.

Kuraokami's Feather Robe, Fairy of Eden, Authority Sandals, Stylish Silent Shoes, Legacy of Wise One, Ghost Whisper, Awaking Bloom, Twinhead Dragon Mail, Four of a Kind, Loud Park, Spenta Armaiti, Gracies Aranea now use iRO's refine levels or effects, so they get weaker at lower refines. To turn off one item only, add
it under Add items, choose Remove item, then Save & Export.


## v2.9.1: Save & Export keeps older renewal collections

A renewal collection saved before v2.8.0 was left out of a Save & Export made from pre-renewal, so the ZIP's renewal
side came out empty. The collection itself was never lost, and now it is included. If this happened to you, update,
then Save & Export again from either era and install that ZIP.


## v2.10.0: 21 more iRO effect repairs (76 in all) and a new launcher

### New launcher

- The **IRH badge** replaces the "Item Repairs" text button. It sits left of the RODEX (mail) icon and only shows once
  you are in game, not on the login or character screens.
- Drag it anywhere and it stays there. **Escape menu → Reset Item Repairs icon** puts it back by RODEX.
- **Escape menu → Item Repairs** opens the editor too.

### iRO effect repairs

Renewal only. On by default, behind the same "iRO effect repairs" switch. They follow the iRO item descriptions (set
and Grade bonuses are not included).

- **Pursuiter Shoes** (470057): Uses iRO's +11 and +12 tiers (MHP, MSP +7%, ASPD +5% each).
- **Cylinder Boots** (470061): Uses iRO's +9 and +12 tiers; defense bypass needs both Pharmacy skills.
- **Demon Hunting Shoes** (470097): Uses iRO's +11 and +14 tiers and MHP +7% per refine.
- **Prana Boots** (470206): Uses iRO's +9 and +11 tiers; player damage reduction covers Doram too.
- **On Bolt Magic** (28634): Adds the missing +7 and +9 bolt damage bonuses.
- **Wound Maker** (28770): Adds the missing +7 and +9 Throw Shuriken and Haze Slasher bonuses.
- **Flush Sandals** (470362): Adds the missing +12 Merchant and Thief bonuses.
- **Fierce Boots** (470417): Adds the missing +13 bonus: ignore 50% DEF and MDEF.
- **Chaos Sword** (600055): Adds size damage +12% per refine and the missing +13 and +14 tiers.
- **Purity Shadow Shield** (1270047): Damage +5% now starts at +9 as on iRO; adds the +10 fixed cast bonus.
- **Corrupted Shadow Shield** (1270048): Damage +5% now starts at +9 as on iRO; adds the +10 fixed cast bonus.
- **'Merica Hat** (5877): Adds the missing +7 bonus: LUK +10, FLEE +10.
- **Varmundt Energy Suit** (450431): Adds the missing +13 bonus: melee, ranged and magic damage +15%.
- **Rasgand's Soutane** (450583): Adds the missing +13 bonus: after cast delay -20%.
- **Grudge** (28139): Adds the missing +7 bonus: ASPD +10%.
- **Wolf Rayet** (400582): Adds the missing +10 bonus: Perfect Hit +25, after cast delay -20%.
- **Boitata Cap** (401002): Adds Perfect Hit +20, the +9 tier, and +5% damage per 2 refines.
- **Alpha Beast Armor** (450360): Adds the Hawk Rush bonus, +9 knockback immunity and the +10 skill damage.
- **Speculation** (450401): The +9 bonus now applies to Crimson Arrow; adds the +12 tier.
- **Bougainvillea** (450404): Adds the +12 tier; drops a +10 bonus iRO does not list.
- **Tir na nog** (450411): The +9 bonus now cuts the spirit summon cooldowns; adds the +12 tier.

Pursuiter Shoes, Cylinder Boots, Demon Hunting Shoes, Prana Boots now use iRO's refine levels, so they get weaker at lower refines. Bougainvillea loses a +10 bonus the iRO
text does not have. To turn off one item only, add it under Add items, choose Remove item, then Save & Export.


## v2.11.0: a new look, window sizes and a repair check

- **New look**, the same as Item Collection UI: a side menu (Add items, Included repairs, Live changes, What's new),
  one glass panel, and a footer with Save & Export. Everything works as before.
- **Sizes:** the gear at the top right sets the **Window**, **Text** and **Pictures** sizes (Small, Normal, Large,
  Largest). Your choice is kept for next time.
- **Repair check** in Live changes: after Scan my equipment, each worn item shows **IRH repair**, **Repair off**,
  **Your edit** or **Original**. A repaired item lists its refine tiers and lights up the ones your refine reaches.
- **Support the author** moved to the bottom beside Save & Export. To hide it: Mod Settings → Support the author
  button.

### Try it in game (normal account)

1. Open the IRH badge. The window has the new look and the blue title bar.
2. Gear (top right): change Window, Text and Pictures; close and reopen the window, and the sizes are kept.
3. Live changes → Scan my equipment: worn items show their repair badges; pick a repaired one and check its tiers.
4. Mod Settings → Support the author button: switch it off, Apply & restart, and the button is gone.


## v2.12.0: Save & apply live

- **Save & apply live** (footer, beside Save & Export) saves the items you changed under Add items and puts them in
  game right away: custom skills, autocasts, passives, added stats and the minimum equip level. They stay after
  restarts, with no ZIP and no folder swap.
- **Save & Export** is now only needed for **class families, job tiers, transfer rules and the visible falcon**
  (the server keeps those in its item database, which it reads at start), or to share your mod. The message after
  Save & apply live names the items that still need it.
- Undo in Live changes keeps your saved edit live and only removes added stats.

### Try it in game (normal account)

1. Add items: pick a weapon you wear, give it a manual skill or an autocast, click **Save & apply live**. The skill
   works at once (no restart).
2. Apply & restart the app. The skill is still there.
3. Change the item's class families, Save & apply live: the message says those need Save & Export.
4. Remove the item: it goes back to its original in game.


## v2.13.0: cast time and Grade bonuses

- **149 iRO items** now give the cast time reductions (FCT, VCT) and Grade bonuses their official descriptions
  promise. On by default, renewal only, with their own Mod Settings switch: **Cast time & Grade repairs**.
- **Cast & Grade tab:** lists every item and what was missing. **Turn all off in game** / **Turn all on in game**
  switches the gear at once, for everyone on the server. Cards need Mod Settings and Apply & restart.
- Five items no longer give refine bonuses early: Kiel Successor Doll, Eddga Follower Doll, Fallen Valkyrie, Royal
  Moscovia Cape, Demigod Katar.
- Set bonuses are not included yet.

### Items

- **Glorious Arc Wand** (1640): Adds its missing cast time reduction.
- **Glorious Cure Wand** (1641): Adds its missing cast time reduction.
- **Harvester Hat** (5902): Adds its missing cast time reduction.
- **Night Sparrow Hat** (18795): Adds its missing cast time reduction.
- **Aqua Bunny Band** (18887): Adds its missing cast time reduction.
- **Maroon Bunny Band** (18888): Adds its missing cast time reduction.
- **Golden Bunny Band** (18889): Adds its missing cast time reduction.
- **Anti Magic Manteau** (20944): Adds its missing cast time reduction.
- **Thanatos Mark (Warrior) Lv.1** (313712): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Warrior) Lv.2** (313713): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Warrior) Lv.3** (313714): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Shooter) Lv.1** (313715): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Shooter) Lv.2** (313716): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Shooter) Lv.3** (313717): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Magic) Lv.1** (313718): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Magic) Lv.2** (313719): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Magic) Lv.3** (313720): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Fighter) Lv.1** (313721): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Fighter) Lv.2** (313722): Adds its missing Grade D, C bonuses.
- **Thanatos Mark (Fighter) Lv.3** (313723): Adds its missing Grade D, C bonuses.
- **Biolab Capricorn Crown** (400120): Adds its missing cast time reduction.
- **Rekenber's Celestial Hat** (400718): Adds its missing Grade C bonuses. Not included: the Grade B area hit.
- **Disciple of Bijou** (400738): Adds its missing cast time reduction; Grade D, C, B, A bonuses (with cast time).
- **Queen Bee Jeweled Crown** (400936): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Robotic Valkyrie Hairband** (400948): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Future Yoyo King Hat** (400974): Adds its missing Grade D, C, B, A bonuses.
- **Boitata Cap** (401002): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Future Wolf King Hat** (401012): Adds its missing Grade D, C, B, A bonuses.
- **Kiel Successor Doll** (401043): Effects wait for their refine level again; Grade D, C, B, A bonuses.
- **Bankrupt Headgear** (401290): Adds its missing Grade D, C, B, A bonuses.
- **Future Gryphon Hat** (401307): Adds its missing Grade D, C, B, A bonuses.
- **Eddga Follower Doll** (401459): Effects wait for their refine level again; Grade D, C, B, A bonuses.
- **Blighted Skullcap** (401544): Adds its missing Grade D, C, B, A bonuses.
- **Rabbit Family Balloon-LT** (420260): Adds its missing cast time reduction.
- **Violent Dragon Shadow Armor-LT** (450357): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Abyss Lake Roaring Armor-LT** (450358): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Alpha Beast Armor** (450360): Adds its missing Grade D bonuses.
- **Orc Ancestor Armor** (450374): Adds its missing Grade D, C, B, A bonuses.
- **Varmundt Energy Suit** (450431): Adds its missing Grade C, B, A bonuses.
- **Rest in Peace** (450439): Adds its missing Grade D, C, B, A bonuses.
- **Saint Knight Armor** (450442): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Dark Apostate Armor** (450444): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Iron Will** (450464): Adds its missing Grade D, C, B, A bonuses.
- **Kiel Academy Uniform** (450468): Adds its missing Grade D, C, B, A bonuses.
- **Thorn Armor** (450516): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Tiara Follower Dress** (450526): Adds its missing Grade A bonuses.
- **Doram Follower Suit** (450535): Adds its missing Grade D, C, B, A bonuses.
- **Novice Follower Suit** (450536): Adds its missing Grade D, C, B, A bonuses.
- **November Rain Robe** (450566): Adds its missing Grade D, C, B, A bonuses.
- **Kage Follower Suit** (450578): Adds its missing Grade D, C, B, A bonuses.
- **Stormy December** (450601): Adds its missing Grade D, C, B, A bonuses.
- **Heavenly Oath** (460100): Adds its missing cast time reduction.
- **Kitten Shield** (460106): Adds its missing Grade C, B, A bonuses.
- **Dark Apostate Shield** (460111): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Odin Grace Shield-LT** (460113): Adds its missing Grade B bonuses.
- **Hard Shell Shield-LT** (460115): Adds its missing Grade D, C, B, A bonuses.
- **Themis Libra-LT** (460116): Adds its missing Grade A bonuses. Not included: the Grade A "Cross Line" cooldown (no such skill).
- **Dragonic Shield** (460117): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Archangel's Aegis-LT** (460119): Adds its missing Grade D bonuses.
- **Legendary Stone Shield** (460130): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Thundershell Ward** (460136): Adds its missing Grade D, C, B, A bonuses.
- **Trap Follower Shield** (460138): Adds its missing Grade D, C, B, A bonuses.
- **Biolab Shield** (460146): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Enhanced Archangel's Shield** (460153): Adds its missing Grade D, A bonuses.
- **Enhanced God-Devouring Demonic Shield** (460167): Adds its missing Grade D, C, B, A bonuses.
- **Venom Shield** (460185): Adds its missing Grade D, C, B, A bonuses.
- **Ancient Knight Shoes** (470340): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Corruption Boots** (470343): Adds its missing Grade D, C, B, A bonuses.
- **Legendary Dragon Shoes** (470345): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Dark Chaser Boots** (470349): Adds its missing Grade D, C, B, A bonuses.
- **Ancient Royal Guard Greaves** (470352): Adds its missing cast time reduction; Grade D, C, B, A bonuses (with cast time).
- **Applause Sandals-LT** (470354): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Pantheon Boots** (470355): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Flush Sandals** (470362): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Muqaddas Shoes** (470363): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Ancient Sky Emperor Shoes** (470372): Adds its missing Grade D, C, B, A bonuses.
- **Poison Shoes** (470382): Adds its missing cast time reduction; Grade D, C, B, A bonuses (with cast time).
- **Last Performer** (470404): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Cycle Follower Greaves** (470414): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Fierce Boots** (470417): Adds its missing Grade D, C, B, A bonuses (with cast time). Not included: the buff listed under Grade A (unclear if it is part of it).
- **Grand Arcanist Boots** (470426): Adds its missing cast time reduction; Grade D, C, B, A bonuses (with cast time).
- **Heretic Acolyte Boots** (470443): Adds its missing Grade D, C, B, A bonuses.
- **Heretic Swordman Boots** (470451): Adds its missing cast time reduction; Grade D, C, B, A bonuses.
- **Wandering Thief Shoes** (470457): Adds its missing Grade D, C, B, A bonuses.
- **Heretic Merchant Boots** (470461): Adds its missing Grade D, C, B, A bonuses.
- **Heretic Taekwon Boots** (470467): Adds its missing Grade D, C, B, A bonuses.
- **Heretic Mage Boots** (470468): Adds its missing Grade D, C, B, A bonuses.
- **Heretic Ninja Boots** (470470): Adds its missing Grade D, C, B, A bonuses.
- **Scarlet Hero Manteau** (480369): Adds its missing cast time reduction. Not included: the Rune Knight cast bonus (unclear refine).
- **Devil Flame Manteau-LT** (480399): Adds its missing Grade D, C, B, A bonuses.
- **Ultio Magic Cloak-LT** (480428): Adds its missing Grade D, C, B, A bonuses.
- **Legendary Performer Manteau** (480455): Adds its missing Grade D, C, B, A bonuses.
- **Wind God Cloak-LT** (480482): Adds its missing Grade D, C, B, A bonuses.
- **Constellation Blessing** (480527): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Will of Ingrid** (480543): Adds its missing Grade A bonuses.
- **Black Cat Backpack** (480557): Adds its missing Grade D, C, B, A bonuses.
- **Colorful Potion Cape-LT** (480594): Adds its missing Grade D, C, B, A bonuses.
- **Royal Morroc Cape** (480597): Adds its missing Grade D, C, B, A bonuses.
- **Giant Mad Bunny-LT** (480599): Adds its missing Grade D, C, B, A bonuses.
- **Wings of Melody** (480604): Adds its missing Grade D, C, B, A bonuses.
- **White Knight Cape** (480607): Adds its missing Grade D, C, B, A bonuses.
- **Royal Monastery Muffler** (480615): Adds its missing Grade D, C, B, A bonuses.
- **Comet Cavalry** (480621): Adds its missing Grade D, C, B, A bonuses.
- **Boreas Wings** (480639): Adds its missing Grade D, C, B, A bonuses.
- **Avenger Cloak of Naght Sieger-LT** (480650): Adds its missing Grade D, C, B bonuses. Not included: the Grade A Betelgeuse bonus (not on this server).
- **Spirit Cloak of Naght Sieger-LT** (480651): Adds its missing Grade D, C, B bonuses. Not included: the Grade A Betelgeuse bonus (not on this server).
- **Fallen Valkyrie** (480663): Effects wait for their refine level again; Grade D, C, B, A bonuses.
- **Juncea Follower Wing** (480681): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Royal Moscovia Cape** (480697): Effects wait for their refine level again; Grade D, C, B, A bonuses.
- **Royal Dragon Cape** (480698): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Enhanced Reforming Magic Cloak** (480759): Adds its missing Grade D bonuses.
- **Abysmal Follower Cape** (480823): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Enhanced Battle Aura Manteau** (480869): Adds its missing Grade D, C, B, A bonuses.
- **Dark Scientist Robe** (480899): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Divine Bell** (490553): Adds its missing cast time reduction.
- **Fake Alloy G Module** (490628): Adds its missing cast time reduction.
- **Gentle Breeze Fan** (490741): Adds its missing cast time reduction.
- **Poenitentia Ring (Spirit Handler)** (490742): Adds its missing cast time reduction.
- **Haze of Dragon Necklace** (490773): Adds its missing cast time reduction.
- **Poenitentia Ring (Shinkiro&Shiranui)** (490774): Adds its missing cast time reduction.
- **Enhanced Restoration Ring-LT** (490818): Adds its missing Grade D, C, B, A bonuses.
- **Chaos Necklace** (490836): Adds its missing cast time reduction.
- **Ring of Evil (Imperial Guard)** (490840): Adds its missing cast time reduction.
- **Ring of Evil (Elemental Master)** (490844): Adds its missing cast time reduction.
- **Celine's Brooch-LT** (490866): Adds its missing Grade D, C, B, A bonuses.
- **Celine Kimi Pendant-LT** (490867): Adds its missing Grade D, C, B, A bonuses.
- **Enhanced Restoration Ring** (490957): Adds its missing Grade D, C, B, A bonuses.
- **Spin Ball** (491013): Adds its missing Grade D, C, B bonuses.
- **Purple Haze** (491057): Adds its missing Grade D, C, B, A bonuses.
- **Ring of Ice Lord** (491102): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Agni Sword** (500118): Adds its missing Grade D, C, B, A bonuses.
- **Vlad The Impaler** (500133): Adds its missing Grade D, C, B, A bonuses.
- **Kiri no Tsuyu-LT** (510060): Adds its missing Grade D, C, B bonuses.
- **Blood Ruby Dagger** (510222): Adds its missing Grade D, C, B, A bonuses.
- **Thorn Breaker** (520062): Adds its missing Grade D, C, B, A bonuses.
- **Polluted Grimoire** (540124): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Time Distortion** (540126): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Purified Forbidden Grimoire** (540149): Adds its missing Grade D, C, B, A bonuses.
- **Fenrir Staff** (550169): Adds its missing Grade D, C, B, A bonuses.
- **Coatneis Knuckle** (560077): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Abydos Morning Star** (590093): Adds its missing Grade D, C, B, A bonuses.
- **Divine Mace** (590109): Adds its missing Grade D, C, B, A bonuses (with cast time).
- **Chaos Sword** (600055): Adds its missing Grade D, C, B bonuses (with cast time).
- **Demigod Katar** (610103): Effects wait for their refine level again; Grade D, C, B, A bonuses.
- **Mugen Shuriken** (650066): Adds its missing Grade A bonuses.
- **Lycanthrope Bow** (700126): Adds its missing Grade D, C, B, A bonuses.
- **Vayu Follower Bow** (700144): Adds its missing Grade D, C, B, A bonuses.
- **Dead Man's Revolver** (800048): Adds its missing Grade D, C, B, A bonuses.
- **Sanctified Shadow Shield** (1270049): Adds its missing cast time reduction.


## v2.14.0: Stone Enchanter

- **A new NPC** in Prontera (164, 172) and at the official spot in Malangdo (mal_in01 24, 121), renewal only. It puts
  **418 stones** on the costume you wear: costume stones, class stones, effects and footprints.
- **Where stones go:** Upper, Middle, Lower: sockets 1, 2, 3 of the costume headgear. Garment: socket 1 of the costume
  garment. Dual: socket 2 of the garment. Effects and footprints: socket 4.
- Free and always succeeds (on iRO, stat stones work half the time). Taking a stone out gives it back.
- **Preview an effect** shows it on you for 15 seconds. The NPC says so when the game client has no picture for one.
- Cherry Blossom Footprints now work; the server had left them empty.
- Switch: Mod Settings, **Stone Enchanter NPC**.

## v2.14.1

- The Stone Enchanter's **Place a stone** stopped when your bag held anything that is not a stone. Fixed.

## v2.15.0: Preview

- **Preview tab:** your character with everything you wear: turn it, sit, walk, attack or lie dead, take pieces off, and try every stone effect.
- **Stone Enchanter:** Preview an effect can now open that tab, or show it on you for 15 seconds as before.
- **Fix:** hats show above costume hair instead of under it, in the whole game. The switch is in the Preview tab.
- **Fix:** wings, carts and big costumes are no longer cut off in the Equip window, Switch Equip and the item preview.

## v2.15.1: Clearer search

- **Skill search:** matches now show as a list you can click, with the exact name or ID first. Before, they were hidden in a closed drop-down.
- **Add items** searches while you type a name or ID. If you type a skill there, it tells you where skills are.
- **Put all saved items in game:** a new button in Add items. After updating the mod, one click brings back the skills, autocasts, stats and equip levels you had exported.

## v2.16.0: One save button

- **One save button:** Save & apply live now does everything: class families, job tiers, transfer rules and the visible falcon too, with no restart. Save & Export is gone. Needs Ragnarok Offline 1.8.9.
- **Updating?** Open Add items and click **Put all saved items in game** once. Items you had exported are in your saved items, not in the mod folder any more.
- **Heretic and Royal items:** Heretic Taekwon and Ninja Boots, Royal Monastery Muffler, Royal Dragon Cape and Royal Geffen Cape get the refine, class and autocast bonuses they were missing (81 iRO effect repairs in all). Search "Heretic" or "Royal" in Included repairs. Royal Prontera, Payon, Nightwatch and Alberta Capes are already right in the game.
- **World Sync Extras:** works alongside v2.2.2 with nothing to switch on. The game has had its class fixes built in since 1.8.9, so the old compatibility box is gone.

## v2.16.1: Grade bonuses count once

- **Fix: Grade bonuses counted twice in sets.** Wearing a graded item together with the right card or second piece gave many Grade bonuses a second time (125 sets on 116 items, since v2.13.0). They count once now, so some sets show lower stats than before. Real set bonuses stay.
- **Fix:** Tiara Follower Dress and Mugen Shuriken gave a Grade A bonus that belongs to a card set. They have their own Grade bonuses now. Chaos Sword gets its missing Grade A bonus.

## v2.17.0: New look and assistant

- **25 more items repaired** (106 in all): Scarlet Hero Manteau, Punishment Chain Shield, Enhanced Reforming Magic Cloak, Ancient Knight Shoes, Disciple of Bijou, Future Yoyo King Hat, Dragonic Shield, Odin Grace Shield, Ancient Sky Emperor Shoes, Devil Flame Manteau-LT, Ultio Magic Cloak-LT, Wind God Cloak-LT, Twinhead Dragon Boots, Mamaragan, Guardian Soul, Mecha Engine Wing, Dark Scientist Robe, Dungeon Metal Armor, Champion Glove, Gloves of Hassan, Icarus Gloves, Mad Alchemist Glove, Priest Glove, Paladin Glove, Arjuna Bow Thimble. Refine, class and Base Level conditions count now, so some give less than before at low refine.
- **Pre-renewal repairs:** 24 classic items have effects they were missing, such as Cleaver, Crown of Deceit, Rabbit Bonnet and Glorious Apocalypse.
- **New look:** the editor now matches the Adventure Hub: a Ragnarok sky, a cream page and bigger, clearer menus.
- **A new assistant** stands in the side menu and moves. Choose who it is in the gear menu: Maura, Elyumina, Maggi, Spica Nerius, Katsua, Lunain, Iwin or Skia Nerius.
- **World Sync Extras v2.2.2 and app 1.9.0:** checked again side by side. Both mods can stay on, with nothing to switch.
