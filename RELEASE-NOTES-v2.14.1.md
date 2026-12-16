## Item Repair Hub v2.14.1

By DaggerHashimoto. **Update if you have v2.14.0.**

- **Fixed:** the Stone Enchanter's **Place a stone** stopped when your bag held anything that is not a stone, so stones
  could not be placed. No items were lost: it stopped before changing anything.

Everything else is the same as v2.14.0, below.

---

v2.14.0 brought together v2.13.0 and v2.14.0. Both are for **renewal**; pre-renewal is unchanged.

### Stone Enchanter NPC

- A new NPC in **Prontera (164, 172)** and at the empty official spot in **Malangdo** (`mal_in01` 24, 121). It puts
  **418 stones** on the costume you are wearing: costume stones, class stones, visual effects and footprints.
- **Free, and it always succeeds.** (On iRO, stat stones work half the time.)
- **Take a stone out** gives the stone back. So does putting a new stone in a used socket.
- **Preview an effect** shows it on you for 15 seconds. The game client has a picture for 33 of the 43 effects; the NPC
  tells you when there is none (for example Blue Aura, Shadow and Pink Glow).
- It also takes out stones that another enchanter put in a socket without any effect.
- **Cherry Blossom Footprints** now work: the server had left them empty.

| Stone | Goes on | Socket |
|---|---|---|
| Upper / Middle / Lower | Costume headgear in that position | 1 / 2 / 3 |
| Garment | Costume garment | 1 |
| Dual | Costume garment | 2 |
| Effects and footprints | Costume in the position named on the stone | 4 |

Left out, because the server has no working enchant for them: 20th Anniversary Effect, Alitea Stone (Garment), Karnos
Stone (Upper, Middle, Lower), Fox Footprints and Mushroom Footprints.

### Cast time and Grade bonuses: 149 items

- 149 iRO items now give the faster casting (**FCT, VCT**) and **Grade** bonuses their official descriptions promise.
- The new **Cast & Grade** tab lists every item and can turn the gear off or on in game, for everyone on the server.
  Cards need Mod Settings and Apply & restart.
- Five items no longer give refine bonuses too early: Kiel Successor Doll, Eddga Follower Doll, Fallen Valkyrie, Royal
  Moscovia Cape and Demigod Katar.
- Set bonuses are not included yet.

### Turning things off

Mod Settings has a switch for each: **Stone Enchanter NPC** and **Cast time & Grade repairs**. Stones already on your
costumes stay there.

### Updating

- **Find Mods:** update in the app, then **Apply & restart before opening the editor**.
- Your saved collections, live changes and presets are kept. If you made class or transfer changes, open Item Repairs
  after updating and Save & Export again, keeping the installed folder's `.source.json` when you replace the folder.
- When you unpack a Save & Export ZIP, **replace** the `item-repair-hub` folder; don't unpack it on top.

### Tested

- All 20 automated checks pass, and the real server loads the NPC without errors (the fix itself has not been played in game yet).
- All 418 stones were put on and taken out in a simulation of the NPC script, and checked against Divine Pride.
- **Not yet played through in game:** the Stone Enchanter and the cast and Grade bonuses. Try a cheap stone first, and
  please report anything odd.
