import {
	clearSelection,
	getRoomEntries,
	isRoomComplete,
} from "@/store/item-store";
import type { RoomEntry } from "@/store/bundle-logic";
import {
	isSearching,
	settingsStore,
	toggleRoomCollapsed,
} from "@/store/settings-store";
import type { Room, RoomName } from "@/types";
import { BiSolidBadgeCheck } from "solid-icons/bi";
import { FaSolidChevronDown } from "solid-icons/fa";
import { createSignal, For, Show } from "solid-js";
import Bundle from "./bundle";
import PoolPicker from "./pool-picker";
import SlotPicker from "./slot-picker";
import Display from "./atoms/display";

interface Props {
	room: Room & { id: RoomName };
}

const entryKey = (entry: RoomEntry) =>
	entry.kind === "bundle"
		? `bundle:${entry.id}`
		: entry.kind === "slot-unselected"
			? `slot:${entry.slotIndex}`
			: "pool";

const ofKind = <K extends RoomEntry["kind"]>(entry: RoomEntry, kind: K) =>
	entry.kind === kind ? (entry as Extract<RoomEntry, { kind: K }>) : undefined;

export default function RoomSection(props: Props) {
	const [settings] = settingsStore;

	const isCollapsed = () =>
		!isSearching() && settings.collapsedRooms.includes(props.room.id);

	const [settledCollapsed, setSettledCollapsed] = createSignal(isCollapsed());
	const showContent = () => !isCollapsed() || !settledCollapsed();

	return (
		<div class="border-menu bundle-background flex flex-col p-2 content-auto md:p-4">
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
				onTransitionEnd={(e) => {
					if (e.target === e.currentTarget && e.propertyName === "opacity") {
						setSettledCollapsed(isCollapsed());
					}
				}}
			>
				<Show when={showContent()}>
					<For each={getRoomEntries(props.room.id)} keyed={entryKey}>
						{(entry) => (
							<>
								<Show when={ofKind(entry(), "bundle")}>
									{(bundle) => (
										<Bundle
											id={bundle().id}
											onReselect={
												bundle().selection === "fixed"
													? undefined
													: () => clearSelection(props.room.id, bundle())
											}
										/>
									)}
								</Show>
								<Show
									when={!isSearching() && ofKind(entry(), "slot-unselected")}
								>
									{(slot) => (
										<SlotPicker
											room={props.room.id}
											slotIndex={slot().slotIndex}
											options={slot().options}
										/>
									)}
								</Show>
								<Show
									when={!isSearching() && ofKind(entry(), "pool-unselected")}
								>
									{(pool) => (
										<PoolPicker
											room={props.room.id}
											remaining={pool().remaining}
											unselected={pool().unselected}
										/>
									)}
								</Show>
							</>
						)}
					</For>
				</Show>
			</div>
		</div>
	);
}
