import type { BundleMode } from "@/store/bundle-logic";
import { persistentStore } from "@/store/utils";
import { RoomName, Season } from "@/types";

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
