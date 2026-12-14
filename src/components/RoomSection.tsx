import type { RoomEntry } from "@/store/bundle-logic";
import {
	bundleMode,
	clearSlot,
	getRoomEntries,
	isRoomComplete,
	togglePoolBundle,
} from "@/store/item-store";
import { settingsStore, toggleRoomCollapsed } from "@/store/settings-store";
import type { Room, RoomName } from "@/types";
import { BiSolidBadgeCheck } from "solid-icons/bi";
import { FaSolidChevronDown } from "solid-icons/fa";
import { For } from "solid-js";
import Bundle from "./Bundle";
import PoolPicker from "./PoolPicker";
import SlotPicker from "./SlotPicker";
import Display from "./atoms/Display";

interface Props {
	room: Room & { id: RoomName };
}

type BundleEntry = Extract<RoomEntry, { kind: "bundle" }>;

export default function RoomSection(props: Props) {
	const [settings] = settingsStore;

	const isCollapsed = () => settings.collapsedRooms.includes(props.room.id);

	const isChangeable = (entry: BundleEntry) => {
		const remixed = props.room.remixed;
		if (bundleMode() !== "remixed" || !remixed) return false;
		if ("pool" in remixed) return true;
		const slot = remixed.slots[entry.slotIndex];
		return typeof slot !== "string" && slot.length > 1;
	};

	const changeSelection = (entry: BundleEntry) => {
		if (props.room.remixed && "pool" in props.room.remixed) {
			togglePoolBundle(props.room.id, entry.id);
		} else {
			clearSlot(props.room.id, entry.slotIndex);
		}
	};

	return (
		<div class="border-menu bundle-background flex flex-col p-2 md:p-4">
			<button
				class="mx-auto flex w-full items-center gap-2"
				onClick={() => toggleRoomCollapsed(props.room.id)}
			>
				<FaSolidChevronDown
					size="24"
					class={["transition-transform", isCollapsed() && "-rotate-90"]}
				/>
				<Display>{props.room.name}</Display>
				{isRoomComplete(props.room.id) && (
					<BiSolidBadgeCheck
						size="28"
						class="fill-green-700 dark:fill-green-400"
					/>
				)}
			</button>
			<div
				class={[
					"box-border flex flex-wrap items-start justify-center gap-2 overflow-hidden transition-[max-height,padding,opacity] md:gap-y-4",
					isCollapsed()
						? "max-h-0 p-0 opacity-0"
						: "max-h-[500rem] pt-4 opacity-100",
				]}
			>
				<For each={getRoomEntries(props.room.id)}>
					{(entry) =>
						entry.kind === "bundle" ? (
							<Bundle
								id={entry.id}
								onChange={
									isChangeable(entry) ? () => changeSelection(entry) : undefined
								}
							/>
						) : entry.kind === "unselected" ? (
							<SlotPicker
								room={props.room.id}
								slotIndex={entry.slotIndex}
								options={entry.options}
							/>
						) : (
							<PoolPicker
								room={props.room.id}
								remaining={entry.remaining}
								pool={entry.pool}
							/>
						)
					}
				</For>
			</div>
		</div>
	);
}
