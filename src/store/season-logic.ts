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
	storeId,
} from "./bundle-logic";

export type SeasonItem = {
	bundle: BundleName;
	item: BundleItem;
	stored: boolean;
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

export const seasonItems = (
	mode: BundleMode,
	selections: RemixedSelections,
	stored: StoredItems,
): SeasonItem[] =>
	(Object.keys(ROOMS) as RoomName[]).flatMap((room) =>
		roomEntries(room, mode, selections).flatMap((entry) => {
			if (entry.kind !== "bundle") return [];
			const variant = resolveBundle(entry.id, mode);
			const storedIds = stored[entry.id] ?? [];
			const complete = isBundleCompleteFor(variant, storedIds);
			return variant.items.flatMap((slot) => {
				const filled = isSlotFilled(slot, storedIds);
				return slotAlternatives(slot).flatMap((item) => {
					const isStored = storedIds.includes(storeId(item));
					if (!isStored && (complete || filled)) return [];
					return [{ bundle: entry.id, item, stored: isStored }];
				});
			});
		}),
	);

export const seasonPlan = (
	items: readonly SeasonItem[],
	season: Season,
	query = "",
) => {
	const available = items.filter(
		(o) =>
			isAvailableIn(o.item, season) && matchesSearch(query, o.item, o.bundle),
	);
	const leaving = available.filter((o) => leavesAfter(o.item, season));
	const byBundle = new Map<BundleName, SeasonItem[]>();
	for (const o of available) {
		if (leaving.includes(o)) continue;
		byBundle.set(o.bundle, [...(byBundle.get(o.bundle) ?? []), o]);
	}
	return {
		count: available.filter((o) => !o.stored).length,
		leaving,
		byBundle: [...byBundle.entries()],
	};
};
