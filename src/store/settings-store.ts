import { persistentStore } from "@/store/utils";
import type { BundleMode, RoomName, Season } from "@/types";

export type Settings = {
	bundleMode: BundleMode;
	collapsedRooms: RoomName[];
	filterSeason?: Season;
	filterSeasonExclusive?: boolean;
};

export const settingsStore = persistentStore<Settings>("settings", {
	bundleMode: "normal",
	collapsedRooms: [],
});

export const toggleRoomCollapsed = (roomName: RoomName) => {
	const [, setState] = settingsStore;

	setState((draft) => {
		draft.collapsedRooms = draft.collapsedRooms.includes(roomName)
			? draft.collapsedRooms.filter((room) => room !== roomName)
			: [...draft.collapsedRooms, roomName];
	});
};

export const bundleMode = (): BundleMode =>
	settingsStore[0].bundleMode === "remixed" ? "remixed" : "normal";

export const setBundleMode = (mode: BundleMode) => {
	const [, setState] = settingsStore;

	setState((draft) => {
		draft.bundleMode = mode;
	});
};
