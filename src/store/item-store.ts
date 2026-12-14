import { ROOMS } from "@/constants/rooms";
import type { BundleName, RemixedSelections, Room, RoomName } from "@/types";
import {
	type BundleEntry,
	isBundleCompleteFor,
	isRoomCompleteFor,
	resolveBundle,
	roomEntries,
	selectedPoolBundles,
	slotAlternatives,
} from "./bundle-logic";
import { matchesSearch, outstandingItems } from "./season-logic";
import { bundleMode, searchQuery } from "./settings-store";
import { persistentStore } from "./utils";

type ItemStore = { [key in BundleName]?: string[] };

const normalItemStore = persistentStore<ItemStore>("storedItems", {});

const remixedItemStore = persistentStore<ItemStore>("storedItemsRemixed", {});

const remixedSelections = persistentStore<RemixedSelections>(
	"remixedSelections",
	{ slots: {}, pools: {} },
);

const activeItemStore = () =>
	bundleMode() === "remixed" ? remixedItemStore : normalItemStore;

export const storedItemsIn = (bundleName: BundleName): readonly string[] =>
	activeItemStore()[0][bundleName] ?? [];

export const isItemStored = (bundleName: BundleName, itemId: string) =>
	storedItemsIn(bundleName).includes(itemId);

export const storeItem = (bundleName: BundleName, itemId: string) => {
	const [, setStoredItems] = activeItemStore();

	setStoredItems((draft) => {
		const stored = draft[bundleName] ?? [];
		if (!stored.includes(itemId)) draft[bundleName] = [...stored, itemId];
	});
};

export const unstoreItem = (bundleName: BundleName, itemId: string) => {
	const [, setStoredItems] = activeItemStore();

	setStoredItems((draft) => {
		draft[bundleName] = draft[bundleName]?.filter((item) => item !== itemId);
	});
};

export const selectSlot = (
	roomName: RoomName,
	slotIndex: number,
	bundleName: BundleName,
) => {
	const [, setSelections] = remixedSelections;

	setSelections((draft) => {
		const slots = draft.slots[roomName];
		if (slots) slots[slotIndex] = bundleName;
		else draft.slots[roomName] = { [slotIndex]: bundleName };
	});
};

const clearSlot = (roomName: RoomName, slotIndex: number) => {
	const [, setSelections] = remixedSelections;

	setSelections((draft) => {
		const slots = draft.slots[roomName];
		if (slots) delete slots[slotIndex];
	});
};

export const togglePoolBundle = (
	roomName: RoomName,
	bundleName: BundleName,
) => {
	const room: Room = ROOMS[roomName];
	if (!room.remixed || !("pool" in room.remixed)) return;
	const { pick, pool } = room.remixed;
	const [, setSelections] = remixedSelections;

	setSelections((draft) => {
		const selected = draft.pools[roomName] ?? [];
		if (selected.includes(bundleName)) {
			draft.pools[roomName] = selected.filter((id) => id !== bundleName);
		} else if (selectedPoolBundles(pool, selected).length < pick) {
			draft.pools[roomName] = [...selected, bundleName];
		}
	});
};

export const clearSelection = (roomName: RoomName, entry: BundleEntry) => {
	if (entry.selection === "pool") togglePoolBundle(roomName, entry.id);
	else if (entry.selection === "slot") clearSlot(roomName, entry.slotIndex);
};

export const activeVariant = (bundleName: BundleName) =>
	resolveBundle(bundleName, bundleMode());

export const isBundleComplete = (bundleName: BundleName) =>
	isBundleCompleteFor(activeVariant(bundleName), storedItemsIn(bundleName));

export const isRoomComplete = (roomName: RoomName) =>
	isRoomCompleteFor(
		roomName,
		bundleMode(),
		remixedSelections[0],
		activeItemStore()[0],
	);

export const getRoomEntries = (roomName: RoomName) =>
	roomEntries(roomName, bundleMode(), remixedSelections[0]);

export const getOutstandingItems = () =>
	outstandingItems(bundleMode(), remixedSelections[0], activeItemStore()[0]);

export const bundleMatchesSearch = (bundleName: BundleName) =>
	activeVariant(bundleName).items.some((slot) =>
		slotAlternatives(slot).some((item) =>
			matchesSearch(searchQuery(), item, bundleName),
		),
	);

export const roomMatchesSearch = (roomName: RoomName) =>
	getRoomEntries(roomName).some(
		(entry) => entry.kind === "bundle" && bundleMatchesSearch(entry.id),
	);
