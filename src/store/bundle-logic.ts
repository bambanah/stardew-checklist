import { BUNDLES } from "@/constants/bundles";
import { ROOMS } from "@/constants/rooms";
import type {
	Bundle,
	BundleItem,
	BundleName,
	BundleSlot,
	BundleVariant,
	Room,
	RoomName,
} from "@/types";

export type BundleMode = "normal" | "remixed";

export const storeId = (item: BundleItem) =>
	typeof item === "string" ? item : (item.id ?? item.item);

const slotAlternatives = (slot: BundleSlot): readonly BundleItem[] =>
	typeof slot === "object" && "one_of" in slot ? slot.one_of : [slot];

export const flattenSlots = (slots: readonly BundleSlot[]): BundleItem[] =>
	slots.flatMap(slotAlternatives);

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
) =>
	variant.items.filter((slot) =>
		slotAlternatives(slot).some((item) => storedIds.includes(storeId(item))),
	).length;

export const isBundleCompleteFor = (
	variant: BundleVariant,
	storedIds: readonly string[],
) => filledSlots(variant, storedIds) >= variant.items_required;

export type RemixedSelections = {
	slots: { [room in RoomName]?: { [slotIndex: number]: BundleName } };
	pools: { [room in RoomName]?: readonly BundleName[] };
};

export type StoredItems = { [bundle in BundleName]?: readonly string[] };

export type RoomEntry =
	| { kind: "bundle"; id: BundleName; slotIndex: number }
	| { kind: "unselected"; slotIndex: number; options: readonly BundleName[] }
	| {
			kind: "pool-unselected";
			remaining: number;
			pool: readonly BundleName[];
	  };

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
		}));
	}
	if ("pool" in room.remixed) {
		const { pick, pool } = room.remixed;
		const selected = [...new Set(selections.pools[roomName] ?? [])]
			.filter((id) => pool.includes(id))
			.slice(0, pick);
		const entries: RoomEntry[] = selected.map((id, slotIndex) => ({
			kind: "bundle",
			id,
			slotIndex,
		}));
		return selected.length < pick
			? [
					...entries,
					{ kind: "pool-unselected", remaining: pick - selected.length, pool },
				]
			: entries;
	}
	return room.remixed.slots.map((slot, slotIndex): RoomEntry => {
		const options = typeof slot === "string" ? [slot] : slot;
		const selected =
			options.length === 1
				? options[0]
				: selections.slots[roomName]?.[slotIndex];
		return selected && options.includes(selected)
			? { kind: "bundle", id: selected, slotIndex }
			: { kind: "unselected", slotIndex, options };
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
