# FAPI Game Mechanics & Save Format

## `fapi-save.txt` is raw GZip UTF-8 JSON with a trailing 44-char Base64 SHA-256 checksum

- **source:** Local game save `fapi-save.txt` (`%APPDATA%\..\LocalLow\Oni Gaming\Farmer Against Potatoes Idle\fapi-save.txt`) @ `FAPI GameVersion 10562`
- **tags:** `game data / community`
- **scope:** `FAPI v10562`, PC / Steam
- **added:** 2026-12-23
- **last-checked:** pinned
- **excerpt:**
  - `HEX: 1F 8B 08 00 00 00 00 00 00 0A ...` _(Raw GZip container; decompresses to UTF-8 JSON starting with `{"NewGame":2,...,"GameVersion":10562,...}`.)_
  - Immediately after the closing `}` of the JSON payload, FAPI appends a 44-character Base64 SHA-256 checksum, causing naive `JSON.parse()` to fail unless the balanced `{...}` substring is extracted first.
  - Large currencies serialize as Unity `BigDouble` objects (`{ "mantissa": <number>, "exponent": <number> }`), and the in-game `copysave` action exports the save as a Base64-encoded clipboard string.

## `FarmingShop` uses super-exponential cost formulas, flat save keys, and has a 15-vs-16 `ContagionHP` quirk

- **source:** Local game binary `Farmer Against Potatoes Idle_Data/Managed/Assembly-CSharp.dll` (`FarmingShop` type, RVAs `1176976`–`1253600`) @ `FAPI GameVersion 10562`
- **tags:** `game data / community`
- **scope:** `FAPI v10562` (Steam Mono build)
- **added:** 2026-12-23
- **last-checked:** pinned
- **excerpt:**
  - Repeatable French Fry Corner upgrades scale via `(c0 + c1 * L) * (r0 + r1 * L)^L` rather than `baseCost * mult^L` (e.g., `Multiply Fries Earned`: `c0 = 5, c1 = 1, r0 = 1.075, r1 = 0.00375, max = 2500`). Two French Fry Corner upgrades add their constant term outside the exponential (`flatOffset + (c1 * L) * (r0 + r1 * L)^L`): `Healthy Potato` (`FarmingShopPlantHealthyPotatoEarning`: `1 + L * (1.015 + 0.00075 * L)^L`, max `4000`) and `Improve Harvest Formula` (`FarmingShopPlantManualHarvestFormula`: `2 + (2 * L) * (1.025 + 0.00125 * L)^L`, max `3500`).
  - Save files store only top-level integer levels (`FarmingShopFries*`, `FarmingShopAutoPlotBought`, `FarmingShopKeepPlotBought`, plus `FarmingShopPlantHealthyPotatoEarning` and `FarmingShopPlantManualHarvestFormula`) and 6 discrete Unique arrays (`FarmingShopUnique*`); upgrade names, costs, and a `FarmingShop` multi-buy quantity selector are not stored in the save.
  - Only `FarmingShopPlantGrowingSpeed`, `FarmingShopPlantRankExpEarned`, `FarmingShopPlantTotalProduction`, and `FarmingShopPlantImprovement` belong to Page 1 Healthy-Potato upgrades; `FarmingShopPlantHealthyPotatoEarning` and `FarmingShopPlantManualHarvestFormula` are French Fries Corner upgrades (`ClickHealthyPotatoFries` and `ClickManualHarvestingFries`, spent from `FrenchFriesCurrent`).
  - `FarmingShopUniqueContagionHP` has 16 elements in `fapi-save.txt`, but `Assembly-CSharp.dll` (`v10562`) only implements 15 tiers (`0..14`).

## Public community tools and wikis do not publish exact `FarmingShop` cost formulas or the 133-card table

- **source:** [DenysAshikhin/gameplay-planner](https://github.com/DenysAshikhin/gameplay-planner) & FAPI Fandom Wiki / Steam Guides (search verification)
- **tags:** `game data / community`
- **scope:** `FAPI v10562`
- **added:** 2026-12-23
- **last-checked:** 2026-12-09 — negative finding
- **excerpt:**
  - No public page in `DenysAshikhin/gameplay-planner`, the FAPI Fandom wiki, or Steam guides documented the exact per-level `FarmingShop` cost coefficients or the 133-card `FarmingShopUniqueMainGame` index-to-cost table as of 2026-12-09; `Assembly-CSharp.dll` IL inspection remains the authoritative source for `src/data/` updates.

## Main Class Talent Tree (`BattleTalents`) has 462 nodes, 6 symmetric sectors, and a dynamic T2 point-spent gate

- **source:** Local game binary `Farmer Against Potatoes Idle_Data/Managed/Assembly-CSharp.dll` (`BattleTalents`, `BattleTalentConnexion`, `ClickSpend`, `PointSpentRequiredCalc`) @ `FAPI GameVersion 10562`
- **tags:** `game data / community`
- **scope:** `FAPI v10562` (Steam Mono build)
- **added:** 2026-12-23
- **last-checked:** pinned
- **excerpt:**
  - The Main Class Talent Tree contains 462 nodes across 6 symmetric class sectors (`Farmer`, `Smasher`, `Hoer`, `Harvester`, `Rancher`, `Freeloader`): 342 Small (`Node[1..342]`, 5 pts), 84 Big (`BigNode[1..84]`, 15 pts), and 36 Giant (`GiantNode[1..36]`, 25 pts). Index 0 of each array is a `100` sentinel.
  - Each class has 2 starting Small nodes (`S1/S2`, `S58/S62`, `S115/S119`, `S172/S176`, `S229/S233`, `S286/S290`) and 2 class-exclusive Ultimate Big nodes (`B4/B7`, `B18/B21`, `B32/B35`, `B46/B49`, `B60/B63`, `B74/B77`), leaving 452 reachable nodes (`3,720` max points) per class.
  - T2 nodes (`90` Small, `30` Big, `18` Giant) require `TalentPointsInvested >= PointSpentRequired`, where `PointSpentRequired = 500 + 15 * t2SmallBought + 30 * t2BigBought + 50 * t2GiantBought`.
  - Several `ClickBigNode*` C# method names retain legacy names (e.g., `ClickBigNode3EnhancingChanceUp` sets `CritDmgTitle`, `ClickBigNode11DungeonRewardUp` sets `PetLevelExpTitle`, `ClickBigNode24BoostExpUp` sets `BrewExpTitle`); `TalentTitleText` field assignments are authoritative.
