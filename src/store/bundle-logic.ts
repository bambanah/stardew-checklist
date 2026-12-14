import { BUNDLES } from "@/constants/bundles";
import { ROOMS } from "@/constants/rooms";
import type {
	Bundle,
	BundleItem,
	BundleMode,
	BundleName,
	BundleSlot,
	BundleVariant,
	RemixedSelections,
	Room,
	RoomName,
	StoredItems,
} from "@/types";

export const storeId = (item: BundleItem) =>
	typeof item === "string" ? item : (item.id ?? item.item);

export const slotAlternatives = (slot: BundleSlot): readonly BundleItem[] =>
	typeof slot === "object" && "one_of" in slot ? slot.one_of : [slot];

export const isSlotFilled = (slot: BundleSlot, storedIds: readonly string[]) =>
	slotAlternatives(slot).some((item) => storedIds.includes(storeId(item)));

export const shortBundleName = (id: BundleName) =>
	BUNDLES[id].name.replace(" Bundle", "");

export const resolveBundle = (
	id: BundleName,
	mode: BundleMode,
): BundleVariant => {
	const bundle: Bundle = BUNDLES[id];
	return mode === "remixed" && bundle.remixed
		? { ...bundle, ...bundle.remixed }
		: bundle;
};

export const filledSlots = (
	variant: BundleVariant,
	storedIds: readonly string[],
) => variant.items.filter((slot) => isSlotFilled(slot, storedIds)).length;

export const isBundleCompleteFor = (
	variant: BundleVariant,
	storedIds: readonly string[],
) => filledSlots(variant, storedIds) >= variant.items_required;

export type BundleSelection = "fixed" | "slot" | "pool";

export type RoomEntry =
	| {
			kind: "bundle";
			id: BundleName;
			slotIndex: number;
			selection: BundleSelection;
	  }
	| {
			kind: "slot-unselected";
			slotIndex: number;
			options: readonly BundleName[];
	  }
	| {
			kind: "pool-unselected";
			remaining: number;
			unselected: readonly BundleName[];
	  };

export type BundleEntry = Extract<RoomEntry, { kind: "bundle" }>;

export const selectedPoolBundles = (
	pool: readonly BundleName[],
	selected: readonly BundleName[],
) => [...new Set(selected)].filter((id) => pool.includes(id));

export const roomEntries = (
	roomName: RoomName,
	mode: BundleMode,
	selections: RemixedSelections,
): RoomEntry[] => {
	const room: Room = ROOMS[roomName];
	if (mode === "normal" || !room.remixed) {
		return room.bundles.map((id, slotIndex) => ({
			kind: "bundle",
			id,
			slotIndex,
			selection: "fixed",
		}));
	}
	if ("pool" in room.remixed) {
		const { pick, pool } = room.remixed;
		const selected = selectedPoolBundles(
			pool,
			selections.pools[roomName] ?? [],
		).slice(0, pick);
		const entries: RoomEntry[] = selected.map((id, slotIndex) => ({
			kind: "bundle",
			id,
			slotIndex,
			selection: "pool",
		}));
		return selected.length < pick
			? [
					...entries,
					{
						kind: "pool-unselected",
						remaining: pick - selected.length,
						unselected: pool.filter((id) => !selected.includes(id)),
					},
				]
			: entries;
	}
	return room.remixed.slots.map((slot, slotIndex): RoomEntry => {
		if (typeof slot === "string") {
			return { kind: "bundle", id: slot, slotIndex, selection: "fixed" };
		}
		const selected =
			slot.length === 1 ? slot[0] : selections.slots[roomName]?.[slotIndex];
		if (!selected || !slot.includes(selected)) {
			return { kind: "slot-unselected", slotIndex, options: slot };
		}
		return {
			kind: "bundle",
			id: selected,
			slotIndex,
			selection: slot.length === 1 ? "fixed" : "slot",
		};
	});
};

export const isRoomCompleteFor = (
	roomName: RoomName,
	mode: BundleMode,
	selections: RemixedSelections,
	stored: StoredItems,
) =>
	roomEntries(roomName, mode, selections).every(
		(entry) =>
			entry.kind === "bundle" &&
			isBundleCompleteFor(
				resolveBundle(entry.id, mode),
				stored[entry.id] ?? [],
			),
	);
