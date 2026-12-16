## Item Repair Hub v2.15.1

By DaggerHashimoto. This release contains v2.15.0 and v2.15.1. For **renewal and pre-renewal**.

### Clearer search, easier updates (v2.15.1)

- **Skill search:** matches show as a list you can click, with the exact name or ID first. Before, they were hidden in a
  closed drop-down, so it looked as if nothing was found.
- **Add items** searches while you type a name or ID. If you type a skill there, it tells you where skills are.
- **Put all saved items in game:** a new button in Add items. After an update, one click brings back the skills,
  autocasts, stats and equip levels you had installed with Save & Export.

### Preview tab and costumes (v2.15.0)

- **Preview tab:** your character with everything you wear. Turn it, change its pose, take pieces off and try the stone
  effects. The Stone Enchanter's **Preview an effect** can open it.
- **Fixed:** hats show above costume hair, in the whole game. The switch is in the Preview tab.
- **Fixed:** wings, carts and big costumes are no longer cut off in the Equip window, Switch Equip and the item preview.

### Updating: your items are kept

1. Keep a copy of your installed `item-repair-hub` folder.
2. Update in Find Mods, then **Apply & restart before opening the editor**.
3. In game, open Item Repairs → **Add items** → **Put all saved items in game**.
4. Only if you changed **class families, job tiers, transfer rules or the falcon**: Save & Export once, replace the
   `item-repair-hub` folder with the one in the ZIP (keep the old folder's `.source.json`), then Apply & restart.

### Try it in game (normal account)

1. Add items: type part of an item name; results appear while you type.
2. Pick one, open **Skills**, type `19`: Fire Bolt is first in the list. Click it.
3. Choose Manual use, then **Save & apply live**.
4. **Put all saved items in game:** the message at the bottom names the items that are live.

### Tested

- All 23 automated checks pass.
- v2.15.0 was tried in game by the author. The v2.15.1 search and button were tested in the editor with a simulated
  server, **not yet in game**. Please report anything odd.
