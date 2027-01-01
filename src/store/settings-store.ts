import { persistentStore } from "@/store/utils";
import { createSignal } from "solid-js";
import type { BundleMode, RoomName, Season } from "@/types";

export type Settings = {
	bundleMode: Exclude<BundleMode, "sve">;
	sveBundles?: boolean;
	collapsedRooms: RoomName[];
	filterSeason?: Season;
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

export const bundleMode = (): BundleMode => {
	const [settings] = settingsStore;
	if (settings.bundleMode === "remixed") return "remixed";
	return settings.sveBundles ? "sve" : "normal";
};

export const setSveBundles = (enabled: boolean) => {
	const [, setState] = settingsStore;

	setState((draft) => {
		draft.sveBundles = enabled;
	});
};

export const setBundleMode = (mode: Settings["bundleMode"]) => {
	const [, setState] = settingsStore;

	setState((draft) => {
		draft.bundleMode = mode;
	});
};

export const setFilterSeason = (season?: Season) => {
	const [, setState] = settingsStore;

	setState((draft) => {
		draft.filterSeason = season;
	});
};

export const [searchQuery, setSearchQuery] = createSignal("");

export const isSearching = () => searchQuery().trim() !== "";
