import { BUNDLES } from "@/constants/bundles";
import { ITEMS } from "@/constants/items";
import { ROOMS } from "@/constants/rooms";
import { SEASONS } from "@/constants/seasons";
import type {
	BundleItem,
	BundleMode,
	BundleName,
	RemixedSelections,
	RoomName,
	Season,
	StoredItems,
} from "@/types";
import {
	isBundleCompleteFor,
	isSlotFilled,
	resolveBundle,
	roomEntries,
	slotAlternatives,
} from "./bundle-logic";

export type OutstandingItem = {
	bundle: BundleName;
	item: BundleItem;
};

const nextSeason = (season: Season) =>
	SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];

const itemSeasons = (item: BundleItem): readonly Season[] =>
	ITEMS[typeof item === "string" ? item : item.item].seasons;

export const itemName = (item: BundleItem) =>
	ITEMS[typeof item === "string" ? item : item.item].name;

const isAvailableIn = (item: BundleItem, season: Season) => {
	const seasons = itemSeasons(item);
	return seasons.length === 0 || seasons.includes(season);
};

const leavesAfter = (item: BundleItem, season: Season) => {
	const seasons = itemSeasons(item);
	return seasons.includes(season) && !seasons.includes(nextSeason(season));
};

export const matchesSearch = (
	query: string,
	item: BundleItem,
	bundle: BundleName,
) => {
	const q = query.trim().toLowerCase();
	return (
		!q ||
		itemName(item).toLowerCase().includes(q) ||
		BUNDLES[bundle].name.toLowerCase().includes(q)
	);
};

export const outstandingItems = (
	mode: BundleMode,
	selections: RemixedSelections,
	stored: StoredItems,
): OutstandingItem[] =>
	(Object.keys(ROOMS) as RoomName[]).flatMap((room) =>
		roomEntries(room, mode, selections).flatMap((entry) => {
			if (entry.kind !== "bundle") return [];
			const variant = resolveBundle(entry.id, mode);
			const storedIds = stored[entry.id] ?? [];
			if (isBundleCompleteFor(variant, storedIds)) return [];
			return variant.items
				.filter((slot) => !isSlotFilled(slot, storedIds))
				.flatMap(slotAlternatives)
				.map((item) => ({ bundle: entry.id, item }));
		}),
	);

export const seasonPlan = (
	outstanding: readonly OutstandingItem[],
	season: Season,
	query = "",
) => {
	const available = outstanding.filter(
		(o) =>
			isAvailableIn(o.item, season) && matchesSearch(query, o.item, o.bundle),
	);
	const leaving = available.filter((o) => leavesAfter(o.item, season));
	const byBundle = new Map<BundleName, OutstandingItem[]>();
	for (const o of available) {
		if (leaving.includes(o)) continue;
		byBundle.set(o.bundle, [...(byBundle.get(o.bundle) ?? []), o]);
	}
	return {
		count: available.length,
		leaving,
		byBundle: [...byBundle.entries()],
	};
};
