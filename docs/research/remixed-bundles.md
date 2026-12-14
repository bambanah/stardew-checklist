# Remixed Bundles

Research notes for adding Remixed Community Center bundle tracking to this app. Current as of Stardew Valley 1.6.

## Sources

- [W] Stardew Valley Wiki, [Remixed Bundles](https://stardewvalleywiki.com/Remixed_Bundles), revision 191838 (2026-03-19), read through the MediaWiki API.
- [WB] Stardew Valley Wiki, [Bundles](https://stardewvalleywiki.com/Bundles), revision 195448 (2026-10-27).
- [WO] Stardew Valley Wiki, [Options - Advanced Options](https://stardewvalleywiki.com/Options#Advanced_Options).
- [WM] Stardew Valley Wiki, [Modding:Bundles](https://stardewvalleywiki.com/Modding:Bundles), revision 190173 (2026-01-11), for the bundle string format.
- [RB] Game content file `Content/Data/RandomBundles.json` (1.6), the data the game generates remixed bundles from. Read from the unpacked copy at [kronosta/stardew-data](https://github.com/kronosta/stardew-data/blob/de69cb5ce6/Data/RandomBundles.json) (commit `de69cb5ce6`). An independent 1.6 copy at [Underscore76/SeedFinding `data/RandomBundles1_6.json`](https://github.com/Underscore76/SeedFinding/blob/main/data/RandomBundles1_6.json) has identical values (only `Id` fields differ), and its 1.5 copy `data/RandomBundles.json` was used to confirm the 1.6 changes.
- [B] Game content file `Content/Data/Bundles.json` (1.6), the standard bundles, from the same kronosta/stardew-data commit.
- [G] Decompiled 1.6 game code, [AcidicNic/StardewValleyDecompiled1.6](https://github.com/AcidicNic/StardewValleyDecompiled1.6) (commit `2878fb2480`): `StardewValley/BundleGenerator.cs`, `StardewValley/Game1.cs` (`GenerateBundles`, `loadForNewGame`), `StardewValley/DebugCommands.cs` (`ShuffleBundles`).

Where the wiki and the game data disagree, this document follows the game data and flags the difference.

## How remixed bundles are chosen

### When the option is set

- "Community Center Bundles: Normal / Remixed" is an advanced option on the new game screen [WO]. The game stores it as `Game1.bundleType` (`Default` or `Remixed`) [G].
- Bundles are generated once, in `loadForNewGame` when the save is first created (`if (!loadedGame) GenerateBundles(bundleType)`), and the result is written into the save's world state (`netWorldState.SetBundleData`) [G]. Loading a save never regenerates them, so the option cannot be changed for an existing save in normal play. The only way to re-roll is the `ShuffleBundles` debug command, which regenerates remixed bundles with an unseeded random [G].

### Seeding

- Generation uses `Utility.CreateRandom(uniqueIDForThisGame * 9.0)`, so the selection is fully determined by the save's game seed (`uniqueIDForThisGame`) [G]. Two saves created with the same seed and the Remixed option get the same bundles, including which items were dropped from each bundle. Reproducing it outside the game would need a port of the game's seeded .NET `Random` and `Utility.CreateRandom` hashing; seed-finding tools such as Underscore76/SeedFinding do this, but it is out of scope for a checklist.

### Room structure

Each room in [RB] has an ordered list of bundle keys (slot positions), an optional fixed set (`BundleSets`) and a random pool (`Bundles`). The generator [G] does this per room:

1. Pick one entry from `BundleSets` at random. Every room that has `BundleSets` has exactly one set (`Default`), so those bundles are always present (the wiki calls them "permanent" [W]).
2. For each remaining slot index `i`, collect the pool bundles whose `Index == i` and pick one uniformly at random. The picked bundle is removed from the pool.
3. If no pool bundle has that index, pick uniformly from the remaining pool bundles with `Index == -1` (without replacement). This is how the Boiler Room (3 of 5) and the Bulletin Board (5 of 11) work.

Every room keeps the same number of bundles as standard: Crafts Room 6, Pantry 6, Fish Tank 6, Boiler Room 3, Bulletin Board 5, Vault 4, so 30 bundles in total [RB][B].

The Vault and the Abandoned JojaMart (The Missing Bundle) are not in `RandomBundles.json`, so the generator keeps their entries from the standard `Bundles.json` unchanged [G][RB]. Remixed saves have the same four gold bundles and the same Missing Bundle as normal saves.

### Items within a bundle

Each bundle in [RB] has an `Items` list, a `Pick` count and a `RequiredItems` count. The generator [G] processes them like this:

1. Random tags: every `[a|b|c]` group in the item list is replaced by one option chosen uniformly at random. Each group becomes exactly one item in the bundle. Only Quality Crops and Dye use this.
2. Pick: if `Pick` is not -1 and the list has more items than `Pick`, items are removed at random until `Pick` items remain. These are the items the bundle shows; the removed ones never appear in that save. `Pick = -1` means all listed items are shown.
3. Required: `RequiredItems` is how many of the shown items must be donated to complete the bundle (the number of slots). `RequiredItems = -1` means all shown items are required.

So there are three numbers per bundle that an implementation needs: candidate items (the full list in the data), items shown (after random tags and `Pick`), and items required (slots). When shown is greater than required, the player chooses which shown items to donate [W].

Quality codes in [RB]: `GQ` means minimum gold quality; higher quality (iridium) also counts [W][WM]. No remixed bundle uses silver or iridium minimums.

Category items: `EggCategory` and `MilkCategory` (Home Cook's Bundle) are object categories, not specific items [G]. The wiki says the egg slot takes any egg including Duck, Void and Ostrich eggs but not Dinosaur Egg, and the milk slot takes any milk of any size including goat milk [W].

The 1.6 data writes the Engineer's item and the Children's reward as "Battery"; the game resolves names with a fuzzy item search, so this is the Battery Pack (1.5 data said "Battery Pack") [G][RB].

Selection probabilities follow from the uniform picks: an alternative among N candidates for a slot has a 1/N chance; for Boiler Room each of the 5 bundles appears with probability 3/5, and for Bulletin Board each of the 11 appears with probability 5/11.

## Bundle tables

Column meanings: Shown is the number of items the bundle displays after random selection; Required is the number of slots to fill. Quantities are 1 unless stated. "Gold" means gold quality or better. Status says whether the bundle is identical to its standard version [B], modified, or remix-only.

### Crafts Room (reward: Bridge Repair, unlocking the Quarry)

| Slot | Bundle                     | Candidates                                                                                                 | Shown             | Required | Reward             | Status                      |
| ---- | -------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------- | -------- | ------------------ | --------------------------- |
| 1    | Spring Foraging (fixed)    | Wild Horseradish, Daffodil, Leek, Dandelion, Spring Onion                                                  | 4 (random 4 of 5) | 4        | Spring Seeds x30   | Modified: adds Spring Onion |
| 2    | Summer Foraging (fixed)    | Grape, Spice Berry, Sweet Pea                                                                              | 3                 | 3        | Summer Seeds x30   | Identical                   |
| 3    | Fall Foraging (fixed)      | Common Mushroom, Wild Plum, Hazelnut, Blackberry                                                           | 4                 | 4        | Fall Seeds x30     | Identical                   |
| 4    | Winter Foraging (fixed)    | Winter Root, Crystal Fruit, Snow Yam, Crocus, Holly                                                        | 4 (random 4 of 5) | 4        | Winter Seeds x30   | Modified: adds Holly        |
| 5    | Construction (1 of 3)      | Wood x99, Wood x99, Stone x99, Hardwood x10                                                                | 4                 | 4        | Charcoal Kiln      | Identical                   |
| 5    | Sticky (1 of 3)            | Sap x500                                                                                                   | 1                 | 1        | Charcoal Kiln      | Remix-only                  |
| 5    | Forest (1 of 3, added 1.6) | Moss x10, Fiber x200, Acorn x10, Maple Seed x10                                                            | 3 (random 3 of 4) | 3        | Charcoal Kiln      | Remix-only                  |
| 6    | Exotic Foraging (1 of 2)   | Coconut, Cactus Fruit, Cave Carrot, Red Mushroom, Purple Mushroom, Maple Syrup, Oak Resin, Pine Tar, Morel | 9                 | 5        | Autumn's Bounty x5 | Identical                   |
| 6    | Wild Medicine (1 of 2)     | Purple Mushroom x5, Fiddlehead Fern x5, White Algae x5, Hops x5                                            | 4                 | 3        | Cookout Kit x2     | Remix-only                  |

### Pantry (reward: Greenhouse)

| Slot | Bundle                 | Candidates                                                                                                                                                                                                | Shown             | Required | Reward            | Status                                                                               |
| ---- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------- | ----------------- | ------------------------------------------------------------------------------------ |
| 1    | Spring Crops (fixed)   | Parsnip, Green Bean, Cauliflower, Potato, Kale, Carrot                                                                                                                                                    | 4 (random 4 of 6) | 4        | Speed-Gro x20     | Modified: adds Kale and Carrot (1.6)                                                 |
| 2    | Summer Crops (fixed)   | Tomato, Hot Pepper, Blueberry, Melon, Summer Squash                                                                                                                                                       | 4 (random 4 of 5) | 4        | Quality Sprinkler | Modified: adds Summer Squash (1.6)                                                   |
| 3    | Fall Crops (fixed)     | Corn, Eggplant, Pumpkin, Yam, Broccoli                                                                                                                                                                    | 4 (random 4 of 5) | 4        | Bee House         | Modified: adds Broccoli (1.6)                                                        |
| 4    | Quality Crops (1 of 2) | Four item slots, each one random choice: (a) one of Parsnip, Green Bean, Cauliflower, Potato; (b) one of Melon, Hot Pepper, Blueberry; (c) one of Pumpkin, Eggplant, Yam; (d) Corn. Every item is x5 gold | 4                 | 3        | Preserves Jar     | Modified: standard is fixed Parsnip, Melon, Pumpkin, Corn (x5 gold each), 3 required |
| 4    | Rare Crops (1 of 2)    | Ancient Fruit, Sweet Gem Berry                                                                                                                                                                            | 2                 | 1        | Preserves Jar     | Remix-only                                                                           |
| 5    | Animal (1 of 3)        | Large Milk, Large Brown Egg (item 182), Large Egg (white, item 174), Large Goat Milk, Wool, Duck Egg                                                                                                      | 6                 | 5        | Cheese Press      | Identical                                                                            |
| 5    | Fish Farmer's (1 of 3) | Roe x15, Aged Roe x15, Squid Ink                                                                                                                                                                          | 3                 | 2        | Worm Bin          | Remix-only                                                                           |
| 5    | Garden (1 of 3)        | Tulip, Summer Spangle, Fairy Rose, Blue Jazz, Sunflower                                                                                                                                                   | 5                 | 4        | Quality Sprinkler | Remix-only                                                                           |
| 6    | Artisan (1 of 2)       | Truffle Oil, Cloth, Goat Cheese, Cheese, Honey, Jelly, Apple, Apricot, Orange, Peach, Pomegranate, Cherry                                                                                                 | 12                | 6        | Keg               | Identical                                                                            |
| 6    | Brewer's (1 of 2)      | Mead, Wine, Juice, Pale Ale, Green Tea                                                                                                                                                                    | 5                 | 4        | Keg               | Remix-only                                                                           |

The wiki's Quality Crops table lists every option, which reads as an 11-item bundle [W]; the generator actually resolves each bracket group to a single item, so a save shows exactly 4 items, one per group, and Corn is always one of them [RB][G].

### Fish Tank (reward: Glittering Boulder removed, plus the Copper Pan from Willy)

| Slot | Bundle                            | Candidates                                                                       | Shown | Required | Reward               | Status                                                                |
| ---- | --------------------------------- | -------------------------------------------------------------------------------- | ----- | -------- | -------------------- | --------------------------------------------------------------------- |
| 1    | River Fish (fixed)                | Sunfish, Catfish, Shad, Tiger Trout                                              | 4     | 4        | Deluxe Bait x30      | Identical (1.6 changed the reward from Bait x30 in both modes)        |
| 2    | Lake Fish (fixed)                 | Largemouth Bass, Carp, Bullhead, Sturgeon                                        | 4     | 4        | Dressed Spinner      | Identical                                                             |
| 3    | Ocean Fish (fixed)                | Sardine, Tuna, Red Snapper, Tilapia                                              | 4     | 4        | Warp Totem: Beach x5 | Identical                                                             |
| 4    | Night Fishing (fixed)             | Walleye, Bream, Eel                                                              | 3     | 3        | Glow Ring            | Identical (1.6 changed the reward from Small Glow Ring in both modes) |
| 5    | Crab Pot (always, sole candidate) | Lobster, Crayfish, Crab, Cockle, Mussel, Shrimp, Snail, Periwinkle, Oyster, Clam | 10    | 5        | Crab Pot x3          | Identical                                                             |
| 6    | Specialty Fish (1 of 3)           | Pufferfish, Ghostfish, Sandfish, Woodskip                                        | 4     | 4        | Dish O' The Sea x5   | Identical                                                             |
| 6    | Quality Fish (1 of 3)             | Largemouth Bass (gold), Shad (gold), Tuna (gold), Walleye (gold)                 | 4     | 4        | Dish O' The Sea x5   | Remix-only                                                            |
| 6    | Master Fisher's (1 of 3)          | Lava Eel, Scorpion Carp, Octopus, Blobfish                                       | 4     | 2        | Dish O' The Sea x5   | Remix-only                                                            |

Crab Pot is in the random pool rather than the fixed set, but it is the only candidate for its slot, so it is always present [RB].

### Boiler Room (reward: Minecarts repaired) - 3 chosen at random from 5

| Bundle            | Candidates                                                              | Shown             | Required | Reward            | Status                           |
| ----------------- | ----------------------------------------------------------------------- | ----------------- | -------- | ----------------- | -------------------------------- |
| Blacksmith's      | Copper Bar, Iron Bar, Gold Bar                                          | 3                 | 3        | Furnace           | Identical                        |
| Geologist's       | Quartz, Earth Crystal, Frozen Tear, Fire Quartz                         | 4                 | 4        | Omni Geode x5     | Identical                        |
| Adventurer's      | Slime x99, Bat Wing x10, Solar Essence, Void Essence, Bone Fragment x10 | 4 (random 4 of 5) | 2        | Small Magnet Ring | Modified: adds Bone Fragment x10 |
| Treasure Hunter's | Amethyst, Topaz, Emerald, Diamond, Ruby, Aquamarine                     | 6                 | 5        | Lucky Lunch       | Remix-only                       |
| Engineer's        | Iridium Ore, Battery Pack, Refined Quartz x5                            | 3                 | 3        | Furnace x2        | Remix-only                       |

All Boiler Room pool entries have `Index = -1`, so the three are drawn without replacement and none is guaranteed [RB][G].

### Bulletin Board (reward: +2 hearts with non-datable villagers) - 5 chosen at random from 11

| Bundle                   | Candidates                                                                                                                                                                                      | Shown | Required | Reward                               | Status                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | -------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Chef's                   | Maple Syrup, Fiddlehead Fern, Truffle, Poppy, Maki Roll, Fried Egg                                                                                                                              | 6     | 6        | Pink Cake x1 per [RB] (wiki says x3) | Items identical; reward differs from standard x3                                                       |
| Dye                      | Six item slots, each one random choice: Red Mushroom or Beet; Sea Urchin or Amaranth; Sunflower or Starfruit; Duck Feather or Cactus Fruit; Aquamarine or Blueberry; Red Cabbage or Iridium Bar | 6     | 6        | Seed Maker                           | Modified: standard is fixed Red Mushroom, Sea Urchin, Sunflower, Duck Feather, Aquamarine, Red Cabbage |
| Field Research           | Purple Mushroom, Nautilus Shell, Chub, Frozen Geode                                                                                                                                             | 4     | 4        | Recycling Machine                    | Identical                                                                                              |
| Fodder                   | Wheat x10, Hay x10, Apple x3                                                                                                                                                                    | 3     | 3        | Heater                               | Identical                                                                                              |
| Enchanter's              | Oak Resin, Wine, Rabbit's Foot, Pomegranate                                                                                                                                                     | 4     | 4        | Gold Bar x5                          | Identical                                                                                              |
| Children's               | Ancient Doll, Ice Cream, Cookie, Salmonberry x10                                                                                                                                                | 4     | 3        | Battery Pack x3                      | Remix-only                                                                                             |
| Forager's                | Salmonberry x50, Blackberry x50, Wild Plum x15                                                                                                                                                  | 3     | 2        | Tapper x3                            | Remix-only (1.6 lowered Wild Plum from x20)                                                            |
| Home Cook's              | Egg (any) x10, Milk (any) x10, Wheat Flour x100                                                                                                                                                 | 3     | 3        | Complete Breakfast x5                | Remix-only                                                                                             |
| Helper's (added 1.6)     | Prize Ticket, Mystery Box x5                                                                                                                                                                    | 2     | 2        | Stardrop Tea                         | Remix-only                                                                                             |
| Spirit's Eve (added 1.6) | Jack-O-Lantern, Corn x10, Bat Wing x10                                                                                                                                                          | 3     | 3        | Complete Breakfast x5                | Remix-only                                                                                             |
| Winter Star (added 1.6)  | Holly x5, Plum Pudding, Stuffing, Powdermelon x5                                                                                                                                                | 4     | 2        | Mystery Box x3                       | Remix-only                                                                                             |

Chef's reward: the 1.5 and 1.6 `RandomBundles.json` both say `"1 Pink Cake"`, while the standard `Bundles.json` gives `O 221 3` (three) and the Remixed wiki page shows Pink Cake (3) [RB][B][W]. Going by the data, a remixed Chef's Bundle rewards one Pink Cake. This has not been checked in game.

Dye and Year 1: the Red Cabbage option matters for the "Guarantee Year 1 Completable" option. After generation the game scans every bundle for item 266 (Red Cabbage) and, only if one is present, schedules a guaranteed Red Cabbage Seeds stock at the Traveling Cart [G][WO].

### Vault (reward: Bus Repair) - unchanged

| Bundle  | Cost    | Reward                 |
| ------- | ------- | ---------------------- |
| 2,500g  | 2,500g  | Chocolate Cake x3      |
| 5,000g  | 5,000g  | Quality Fertilizer x30 |
| 10,000g | 10,000g | Lightning Rod          |
| 25,000g | 25,000g | Crystalarium           |

Total 42,500g [W][B].

### Abandoned JojaMart - The Missing Bundle - unchanged

Wine (silver), Dinosaur Mayonnaise, Prismatic Shard, Ancient Fruit x5 (gold), Void Salmon (gold), Caviar; 6 shown, 5 required; completing it builds the Movie Theater [B]. Remixing does not touch it [G][RB].

## Items new to this app

Remixed candidates that have no entry in `src/constants/items.ts`, with the wiki image files (all confirmed to exist through the wiki imageinfo API, so `scripts/fetch-missing-images.ts` can download them by name):

| Item           | Used in      | Wiki image                |
| -------------- | ------------ | ------------------------- |
| Kale           | Spring Crops | `File:Kale.png`           |
| Carrot         | Spring Crops | `File:Carrot.png`         |
| Summer Squash  | Summer Crops | `File:Summer Squash.png`  |
| Broccoli       | Fall Crops   | `File:Broccoli.png`       |
| Moss           | Forest       | `File:Moss.png`           |
| Fiber          | Forest       | `File:Fiber.png`          |
| Acorn          | Forest       | `File:Acorn.png`          |
| Maple Seed     | Forest       | `File:Maple Seed.png`     |
| Prize Ticket   | Helper's     | `File:Prize Ticket.png`   |
| Mystery Box    | Helper's     | `File:Mystery Box.png`    |
| Jack-O-Lantern | Spirit's Eve | `File:Jack-O-Lantern.png` |
| Plum Pudding   | Winter Star  | `File:Plum Pudding.png`   |
| Stuffing       | Winter Star  | `File:Stuffing.png`       |
| Powdermelon    | Winter Star  | `File:Powdermelon.png`    |

Bundle icons not yet in `public/images/bundles/`: Forest (`File:Forest Bundle.png`), Engineer's (`File:Engineer's Bundle.png`), Helper's (`File:Helper's Bundle.png`), Spirit's Eve (`File:Spirit's Eve Bundle.png`), Winter Star (`File:Winter Star Bundle.png`).

Every other remixed item already exists in `items.ts`, including Spring Onion, Holly, Sap, Bone Fragment, Beet, Amaranth, Starfruit, Iridium Bar, Blueberry, Cactus Fruit, Egg (Any), Milk (Any), Large White Egg and Battery Pack.

## Gaps in the current app data

Comparing [RB] and [B] with `src/constants/bundles.ts`, `rooms.ts` and `items.ts` as of this research:

- Missing bundles: Forest (Crafts Room slot 5 alternative), Helper's, Spirit's Eve and Winter Star (Bulletin Board pool, which should list 11 bundles).
- Missing 1.6 candidates: Kale and Carrot in Spring Crops, Summer Squash in Summer Crops, Broccoli in Fall Crops.
- Outdated rewards (1.6): River Fish should be Deluxe Bait x30 (both modes), Night Fishing should be Glow Ring (both modes), Quality Fish and Master Fisher's should be Dish O' The Sea x5, Engineer's should be Furnace x2, and the remixed Chef's reward is Pink Cake x1 per the data.
- Forager's Wild Plum quantity should be 15, not 20.
- Quality Crops and Dye are modelled as flat candidate lists, but each is really a fixed number of slots where each slot is one of a small set of alternatives (4 slots for Quality Crops, 6 for Dye).
- The `Bundle` type has `items_required` but no "items shown" count, so Spring Foraging, Winter Foraging, the three crop bundles, Forest and Adventurer's cannot express "4 of these 5 appear and all 4 are needed" versus Adventurer's "4 of 5 appear and 2 are needed".
- `aged_roe` has `name: "Roe"`; it should be "Aged Roe".
- The Missing Bundle's Ancient Fruit should have `quantity: 5` (gold).

## Implementation notes

- The app cannot know which items the random `Pick` removed, which bracket option was chosen, or which pool bundles were drawn, without replicating the seeded generator. The practical approach is to let the user pick their save's bundles per room (alternatives per slot, or N of the pool) and, for bundles where shown is less than candidates, either let them tick the items that appear or show all candidates and count completion against the required number.
- A bundle model that covers every case needs: a candidate list where each entry is either one item or a group of alternatives (for Quality Crops and Dye), an items-shown count (`Pick`), and an items-required count (`RequiredItems`).
- Per-room selection in remixed mode: Crafts Room, Pantry and Fish Tank are fixed slots with 1 to 3 alternatives each (the current `remixed_bundles` array-of-alternatives shape fits); Boiler Room is 3 of 5 and Bulletin Board is 5 of 11 (the current `{ total, bundles }` shape fits once the pool is complete).
