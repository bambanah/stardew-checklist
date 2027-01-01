import { describe, expect, it } from "vitest";
import { BUNDLES } from "@/constants/bundles";
import type { BundleMode, BundleName, StoredItems } from "@/types";
import {
	filledSlots,
	isBundleCompleteFor,
	isRoomCompleteFor,
	resolveBundle,
	slotAlternatives,
	storeId,
} from "./bundle-logic";

const everyItemStored = () =>
	Object.fromEntries(
		(Object.keys(BUNDLES) as BundleName[]).map((id) => [
			id,
			resolveBundle(id, "remixed").items.flatMap(slotAlternatives).map(storeId),
		]),
	);

describe("bundle completion", () => {
	it("completes a remixed bundle once the required number of its items are stored, ignoring stale ids", () => {
		const springCrops = resolveBundle("spring_crops", "remixed");

		expect(
			isBundleCompleteFor(springCrops, [
				"parsnip",
				"kale",
				"carrot",
				"wood:0",
				"melon",
			]),
		).toBe(false);
		expect(
			isBundleCompleteFor(springCrops, ["parsnip", "kale", "carrot", "potato"]),
		).toBe(true);
	});

	it("counts a one-of group once even when two of its alternatives are stored", () => {
		const dye = resolveBundle("dye", "remixed");
		const fiveGroups = [
			"red_mushroom",
			"beet",
			"amaranth",
			"starfruit",
			"cactus_fruit",
			"blueberry",
		];

		expect(filledSlots(dye, fiveGroups)).toBe(5);
		expect(isBundleCompleteFor(dye, fiveGroups)).toBe(false);
		expect(isBundleCompleteFor(dye, [...fiveGroups, "iridium_bar"])).toBe(true);
	});
});

describe("room completion", () => {
	it("needs the extra SVE items only when SVE bundles are on", () => {
		const selections = { slots: {}, pools: {} };
		const vanillaItems = Object.fromEntries(
			(Object.keys(BUNDLES) as BundleName[]).map((id) => [
				id,
				resolveBundle(id, "normal")
					.items.flatMap(slotAlternatives)
					.map(storeId),
			]),
		);
		const withSveFish = {
			...vanillaItems,
			river_fish: [...vanillaItems.river_fish, "minnow", "goldfish"],
			lake_fish: [...vanillaItems.lake_fish, "tadpole"],
			ocean_fish: [...vanillaItems.ocean_fish, "starfish"],
			night_fishing: [...vanillaItems.night_fishing, "frog"],
			specialty_fish: [
				...vanillaItems.specialty_fish,
				"king_salmon",
				"butterfish",
			],
		};
		const isComplete = (mode: BundleMode, stored: StoredItems) =>
			isRoomCompleteFor("fish_tank", mode, selections, stored);

		expect(isComplete("normal", vanillaItems)).toBe(true);
		expect(isComplete("sve", vanillaItems)).toBe(false);
		expect(isComplete("sve", withSveFish)).toBe(true);
	});

	it("keeps a remixed slot room incomplete until every slot is selected and complete", () => {
		const stored = everyItemStored();

		expect(
			isRoomCompleteFor(
				"crafts_room",
				"remixed",
				{ slots: { crafts_room: { 4: "forest" } }, pools: {} },
				stored,
			),
		).toBe(false);

		const selections = {
			slots: { crafts_room: { 4: "forest", 5: "wild_medicine" } },
			pools: {},
		} as const;

		expect(
			isRoomCompleteFor("crafts_room", "remixed", selections, stored),
		).toBe(true);
		expect(
			isRoomCompleteFor("crafts_room", "remixed", selections, {
				...stored,
				forest: [],
			}),
		).toBe(false);
	});

	it("needs exactly pick complete bundles from a pool room", () => {
		const stored = everyItemStored();
		const pick = (pool: BundleName[]) => ({
			slots: {},
			pools: { boiler_room: pool },
		});

		expect(
			isRoomCompleteFor(
				"boiler_room",
				"remixed",
				pick(["engineers", "geologists"]),
				stored,
			),
		).toBe(false);
		expect(
			isRoomCompleteFor(
				"boiler_room",
				"remixed",
				pick(["engineers", "geologists", "treasure_hunters"]),
				stored,
			),
		).toBe(true);
		expect(
			isRoomCompleteFor(
				"boiler_room",
				"remixed",
				pick(["engineers", "geologists", "treasure_hunters"]),
				{ ...stored, treasure_hunters: [] },
			),
		).toBe(false);
	});
});
