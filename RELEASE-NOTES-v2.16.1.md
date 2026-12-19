## Item Repair Hub v2.16.1

By DaggerHashimoto. This release contains v2.16.0 and v2.16.1. For **renewal and pre-renewal**. **Needs Ragnarok Offline 1.8.9 or newer.**

### One save button: classes and transfer rules are live (v2.16.0)

- **Save & apply live now does everything:** class families, job tiers, transfer rules and the visible falcon too, at once
  and with no restart. They stay after restarts.
- **Save & Export is gone.** No more ZIPs and folder swapping.
- **World Sync Extras:** works next to v2.2.2 with nothing to switch on. The old compatibility box is gone.
- **Heretic and Royal items:** Heretic Taekwon and Ninja Boots, Royal Monastery Muffler, Royal Dragon Cape and Royal Geffen
  Cape get the refine, class and autocast bonuses they were missing (81 iRO effect repairs in all).

### Grade bonuses count once (v2.16.1)

- **Fixed:** a graded item worn with the right card or second piece gave many Grade bonuses twice (125 sets on 116 items,
  since v2.13.0). **Some sets show lower stats than before; that is the correct amount.** Real set bonuses stay.
- **Fixed:** Tiara Follower Dress and Mugen Shuriken gave a Grade A bonus that belongs to a card set. They have their own
  Grade bonuses now. Chaos Sword gets its missing Grade A bonus. Heretic Swordman and Merchant Boots also work while mounted.

### Updating: your items are kept

1. Update Ragnarok Offline to 1.8.9 or newer.
2. Update the mod in Find Mods, then **Apply & restart before opening the editor**.
3. In game, open Item Repairs → **Add items** → **Put all saved items in game**, once.

### Try it in game (normal account)

1. Add items: pick a spare item and allow a class it does not have. **Save & apply live**, then wear it with that class.
2. Block trading on a potion, save, and try to trade it.
3. Restart the server: both rules still work. Switch the items' repairs off and save: back to normal.

### Tested

- All 24 automated checks pass, among them the real editor and server scripts against a simulated game server.
- **Not yet confirmed in game.** If classes or transfer rules do not work for you, please send your server log.

### Known limits

- About 1% of equipment has special scripts; skills and equip level cannot be changed there, classes and transfer rules can.
- Not included: the Vesper card sets' own Grade A bonuses on Tiara Follower Dress and Mugen Shuriken, and Tiara's Grade A Mineas drop.
