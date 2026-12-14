import { BUNDLES } from "@/constants/bundles";
import { ITEMS } from "@/constants/items";
import { ROOMS } from "@/constants/rooms";
import type {
	Bundle,
	BundleItem,
	BundleName,
	BundleSlot,
	ItemName,
	Room,
	RoomName,
} from "@/types";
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

export const isBundleComplete = (bundleName: BundleName) => {
	const itemsStoredInBundle = storedItems[bundleName]?.length ?? 0;

	return itemsStoredInBundle >= BUNDLES[bundleName].items_required;
};

export const isRoomComplete = (roomName: RoomName) => {
	return [...ROOMS[roomName].bundles].every((bundle) =>
		isBundleComplete(bundle),
	);
};

export const getItemSeasons = (item: BundleItem) => {
	return [...ITEMS[typeof item === "string" ? item : item.item].seasons];
};

export const flattenSlots = (slots: readonly BundleSlot[]): BundleItem[] =>
	slots.flatMap((slot) =>
		typeof slot === "object" && "one_of" in slot ? slot.one_of : [slot],
	);

export const getBundlesInRoom = (room: Room) =>
	room.bundles.map((bundleName) => {
		const bundle: Bundle = BUNDLES[bundleName];
		return {
			id: bundleName,
			name: bundle.name,
			reward: bundle.reward,
			items: flattenSlots(bundle.items),
			items_required: bundle.items_required,
		};
	});

export type NormalBundle = ReturnType<typeof getBundlesInRoom>[number];
