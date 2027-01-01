import type { ITEMS } from "@/constants/items";
import type { BUNDLES } from "@/constants/bundles";
import type { ROOMS } from "./constants/rooms";
import type { SEASONS } from "./constants/seasons";
import type { SKILLS } from "./constants/skills";

export type ItemName = keyof typeof ITEMS;
export type BundleName = keyof typeof BUNDLES;
export type RoomName = keyof typeof ROOMS;

export type Season = (typeof SEASONS)[number];
export type Skill = (typeof SKILLS)[number];

export type Quality = "regular" | "silver" | "gold" | "iridium";

export type BundleItem =
	| ItemName
	| {
			item: ItemName;
			id?: string;
			quantity?: number;
			quality?: Quality;
	  };
export type BundleSlot = BundleItem | { one_of: readonly BundleItem[] };

export type BundleVariant = {
	items: readonly BundleSlot[];
	items_shown?: number;
	items_required: number;
	reward: string;
};

export type Bundle = BundleVariant & {
	name: string;
	sve?: Partial<BundleVariant>;
	remixed?: Partial<BundleVariant>;
};

export type Item = {
	name: string;
	seasons: readonly Season[];
	skills: readonly Skill[];
	source: string;
	iconPath?: string;
};

export type RoomSlot = BundleName | readonly BundleName[];

export type Room = {
	name: string;
	reward: string;
	bundles: readonly BundleName[];
	remixed?:
		| { slots: readonly RoomSlot[] }
		| { pick: number; pool: readonly BundleName[] };
};

export type BundleMode = "normal" | "sve" | "remixed";

export type RemixedSelections = {
	slots: { [room in RoomName]?: { [slotIndex: number]: BundleName } };
	pools: { [room in RoomName]?: readonly BundleName[] };
};

export type StoredItems = { [bundle in BundleName]?: readonly string[] };
