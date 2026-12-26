# Item Repair Hub
By **DaggerHashimoto** · **Renewal and pre-renewal** · v2.17.0

Restores **iRO item effects** for 106 items (and 24 in pre-renewal) and **cast time and Grade bonuses** for 149, adds a **Stone Enchanter** NPC for costume stones and effects, lets you change the gear you wear **live, with no restart**, and gives weapons and armor optional **manual-use skills or attack autocasts**, all inside Ragnarok Offline. No custom app build is required.

Open the editor in game from the **IRH badge** beside the RODEX (mail) icon, or **Escape menu → Item Repairs**. The badge appears once you are on a map; drag it anywhere, and Escape menu → Reset Item Repairs Icon puts it back. The gear sets the window, text and picture sizes and your assistant.

![The new look](docs/1-new-look.gif)

- Choose your animated assistant: Maura, Elyumina, Maggi, Spica Nerius, Katsua, Lunain, Iwin or Skia Nerius.
- Add items by ID, name, or Divine Pride link.
- Change class families, job tiers and transfer permissions **live, with no restart**.
- Choose manual-use skills and attack autocasts independently. Selecting a skill alone enables neither.
- Manage consumable transfer permissions; consumables do not receive equipment skills.
- Remove unwanted repairs. Removing a repair never deletes inventory items.
- Start with Agni Sword (500118), Cocytus Armor (450481), and All-in-One Buff Potion (100906).

![Pick your assistant](docs/2-pick-your-assistant.gif)

## Renewal and pre-renewal

The editor and Live changes work in both eras, each with its own item and skill data (pre-renewal from the app's rAthena fork, `db/pre-re`). Once you are on a map, the editor asks the server which era is running (`@irhprobe era`); if the server cannot say, the editor does not load rather than guess.

- **Each era has its own collection** (its own saved draft). The mod folder is the same in both; what you save is never written into it.
- **Repairs per era:** pre-renewal has its own 24 iRO effect repairs in `pre-renewal/`.
- **Renewal only:** the other built-in repairs below (the 106 renewal effect repairs, cast time and Grade, Agni Sword, Cocytus Armor, All-in-One Buff Potion) and the client skill rows. They live in `renewal/`.
- Skills that pre-renewal does not have cannot be chosen there, and the Live changes stat picker leaves out trait stats (POW, P.ATK and so on).

## iRO effect repairs

In renewal, 106 items get the refine tiers, class conditions, autocasts and Base Level bonuses their official iRO descriptions promise; in pre-renewal, 24 items get their missing effects. Both are on by default behind one Mod Settings switch, **iRO effect repairs**. The list, with what changed on each item, is in the editor under **Included repairs → iRO effect repairs** and in the release notes ([v2.7.0](RELEASE-NOTES-v2.7.0.md), [v2.9.0](RELEASE-NOTES-v2.9.0.md), [v2.12.0](RELEASE-NOTES-v2.12.0.md), [v2.16.1](RELEASE-NOTES-v2.16.1.md), [v2.17.0](RELEASE-NOTES-v2.17.0.md)). Some items move to iRO's higher refine levels, or only work for the class named on the item, so they are weaker otherwise. This is not a full audit of every item.

![Included repairs](docs/3-included-repairs.gif)

## Cast time and Grade repairs (renewal)

149 items get the fixed and variable cast time (FCT, VCT) and Grade bonuses their iRO descriptions promise, on by default behind their own switch, **Cast time & Grade repairs**. The **Cast & Grade** tab lists them all and can turn the gear off or on in game. Cards need Mod Settings and Apply & restart. Set bonuses are not included; where the game's set bonus repeats an item's own Grade bonus, it counts once.

## Stone Enchanter (renewal)

An NPC in Prontera (164, 172) and Malangdo (`mal_in01` 24, 121) puts 418 costume stones, class stones, visual effects and footprints on the costume you wear. It is free and always succeeds (iRO gives stat stones 50%), returns a stone when you take it out or replace it, and can preview an effect for 15 seconds. It says so when the game client has no picture for an effect. Switch: Mod Settings → **Stone Enchanter NPC**.

| Stone | Goes on | Socket |
|---|---|---|
| Upper / Middle / Lower | Costume headgear in that position | 1 / 2 / 3 |
| Garment, Dual | Costume garment | 1, 2 |
| Effects and footprints | Costume in the position named on the stone | 4 |

## Preview and costume drawing

The **Preview** tab shows your character with everything you wear: turn it, change its pose, take pieces off and try the stone effects. Nothing on your character changes. Hats are drawn above costume hair in the whole game (the switch is in the Preview tab), and wide costumes are no longer cut off in the equipment windows.

## Live changes

The **Live changes** tab changes the gear you are wearing while the game runs, from an ordinary player account:

- **Scan my equipment** (with refine and cards), read each item's effects in plain English at your refine, and run a **description check** against the in-game description (**Copy report** to share what it finds).
- Add stats or advanced bonus lines, save **presets**, **Apply now**, and **Undo** (or **Undo all**).
- Live changes stay after restarts until you undo them; **Keep in my saved edit** adds them to your saved items.
- **Repair check:** after a scan, each worn item says **IRH repair**, **Repair off**, **Your edit** or **Original**, and a repaired item lights up the refine tiers you have reached.

Every live script is checked against an allow-list in the editor and again by the server NPC (`@irhapply`, bound at level 0). Requests are at most 200 characters each, a game client limit, so scripts are sent in 180-character parts.

## Download and install

Install it from **Find Mods** in the app, or download **ItemRepairHub-v2.17.0.zip** from [Releases](https://github.com/tonspri/item-repair-hub/releases). Use this asset, not GitHub's Source code ZIP, which also includes development files.

Extract its `item-repair-hub` folder into the app's `state/mods` folder, or use the app's mod import. Enable it, **Apply & restart**, and reopen the game client. Back up an existing installation first.

Item Repair Hub is listed in Find Mods ([registry PR 723](https://github.com/Flux159/ragnarokoffline.app/pull/723)). Installing from Find Mods enrolls the copy in updates from this repository's releases.

## Save your repairs

**Save & apply live** is the only save button. It saves the items you changed under Add items and puts them in game at once: custom skills, autocasts, passives, added stats, minimum equip level, **class families, job tiers, transfer rules and the visible falcon**. They stay after restarts. Save & Export, its ZIP and the folder swapping are gone since v2.16.0.

Class families, tiers and transfer rules need **Ragnarok Offline 1.8.9 or newer**. The falcon appears on your character when you wear the item at its refine, and goes when you take it off.

About 1% of equipment has special scripts the live check refuses; there, skills and equip level cannot be changed, but classes and transfer rules can. The editor says so.

![Save & apply live](docs/4-save-and-apply-live.gif)

## Updates and personal collections

Your saved items are in the game client and the server's mod store, not in the mod folder, so an update does not delete them.

**Coming from v2.15.1 or older:** items you installed with Save & Export were in the replaced folder. After the update, Apply & restart, open **Add items** and click **Put all saved items in game** once. Skills, autocasts, stats, equip levels, classes, transfer rules and the falcon all come back.

Saved items use the app's client preferences. A different client or profile, or cleared preferences, may not have them. Live changes and presets survive an update too.

## World Sync compatibility

Works next to **World Sync Extras** (checked with v2.2.2) with nothing to switch on. Only the items you change yourself get your class and transfer rules; every other item keeps World Sync's. Clearing a rule gives World Sync's version back.

## Skills and compatibility

The catalog contains **1,107 selectable player skills**, plus disabled passive/internal/companion/monster/guild and unavailable-reference entries. A Divine Pride listing does not establish server support. Passive skills cannot be autocast. Costs, targeting, equipment requirements and other server restrictions still apply; this is not a universal bypass.

Manual grants use bundled item scripts and can overwrite script changes from other mods. Optional autocasts run on successful normal attacks, not every attempted hit. The editor does not automatically diagnose or repair every item's intended bonuses.

The package needs app 1.8.9 or newer; v2.17.0 was checked with the official app's `mod-check` on Windows and with a simulated game client and server. See the release notes for what has not been played through yet. Item definitions are from app 1.7.4 and skills from 1.7.0; exact skill parity with later app versions is not guaranteed. Linux/macOS and a full registry update cycle have not been tested.

The mod ships client skill rows only for skills the client lacks (Equip Switch, and Return To Lighthalzen's description), so stock skills keep the client's own names, descriptions and skill-tree requirements.

## Source, tests and release build

`mod/` contains the complete distributed mod, built by the author's build scripts. Repository documentation and tools are excluded from the ZIP.

```sh
node tests/check-features-v2.17.0.cjs
node tests/check-pre-renewal-v2.17.0.cjs
node tests/check-item-hub-effects-v2.17.0.cjs
node tests/check-item-hub-skills-v2.17.0.cjs
node tests/check-passive-v2.17.0.cjs
node tests/check-item-hub-export-v2.17.0.cjs
node tests/check-item-hub-removal-v2.17.0.cjs
node tests/check-draft-upgrade-v2.17.0.cjs
python scripts/build-release.py
```

Browser tests of the editor (Edge, with a simulated game client and NPC) run on the author's machine and are not part of CI.

The release workflow builds the ZIP from the public commit after running these tests. Its ZIP timestamps are fixed for repeatable packaging. Files inside match `mod/` exactly.

## Support

If you enjoy this mod, you can [buy DaggerHashimoto a coffee](https://buymeacoffee.com/miisteryap). It is entirely optional. The ☕ button at the bottom of the editor copies the link where the app does not open new windows. To hide it: Mod Settings → Support the author button.

## License and credits

Code: **GPL-3.0-or-later**, see [LICENSE](LICENSE). rAthena baseline: [8aea17a7c35fb5e5ee7caa89ee5f8a7b1a25d2f5](https://github.com/Flux159/rathena/tree/8aea17a7c35fb5e5ee7caa89ee5f8a7b1a25d2f5). Divine Pride skill IDs/names were audited on 2026-10-27; unsupported entries remain disabled references.

The guide illustration was supplied by the author and is retained unchanged. Its rights are separate from the code license; this repository does not represent it as GPL-licensed artwork. The animated assistants and the monsters in the title are drawn from your own game client; none of their files are in the mod. They appear in the recordings above and belong to Gravity. Without them, the still illustration is shown. Fonts: Fraunces and Nunito, SIL Open Font License (`mod/client/editor/fonts/OFL.txt`). No game GRFs, app binaries, personal collections, or private backups are included.
