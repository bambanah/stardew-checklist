import { BUNDLES } from "@/constants/bundles";
import { ITEMS } from "@/constants/items";
import type { BundleItem, BundleName, ItemName, RoomName } from "@/types";
import {
	type RemixedSelections,
	flattenSlots,
	isBundleCompleteFor,
	isRoomCompleteFor,
	resolveBundle,
	roomEntries,
} from "./bundle-logic";
import { persistentStore } from "./utils";

export type StoredItem = {
	bundle: BundleName;
	item: ItemName;
	quantity: number;
};

export const bundleStore = persistentStore<{
	[key in BundleName]?: string[];
}>("storedItems", {});

export const storeItem = (bundleName: BundleName, itemName: string) => {
	const [, setStoredItems] = bundleStore;

	setStoredItems((draft) => {
		(draft[bundleName] ??= []).push(itemName);
	});
};

export const unstoreItem = (bundleName: BundleName, itemName: string) => {
	const [, setStoredItems] = bundleStore;

	setStoredItems((draft) => {
		draft[bundleName] = draft[bundleName]?.filter((item) => item !== itemName);
	});
};

/**
 * GETTERS
 */
const [storedItems] = bundleStore;

const noSelections: RemixedSelections = { slots: {}, pools: {} };

export const isBundleComplete = (bundleName: BundleName) =>
	isBundleCompleteFor(
		resolveBundle(bundleName, "normal"),
		storedItems[bundleName] ?? [],
	);

export const isRoomComplete = (roomName: RoomName) =>
	isRoomCompleteFor(roomName, "normal", noSelections, storedItems);

export const getItemSeasons = (item: BundleItem) => {
	return [...ITEMS[typeof item === "string" ? item : item.item].seasons];
};

export const getBundlesInRoom = (room: { id: RoomName }) =>
	roomEntries(room.id, "normal", noSelections).flatMap((entry) => {
		if (entry.kind !== "bundle") return [];
		const bundle = resolveBundle(entry.id, "normal");
		return [
			{
				id: entry.id,
				name: BUNDLES[entry.id].name,
				reward: bundle.reward,
				items: flattenSlots(bundle.items),
				items_required: bundle.items_required,
			},
		];
	});

export type NormalBundle = ReturnType<typeof getBundlesInRoom>[number];
