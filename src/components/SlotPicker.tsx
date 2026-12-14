import { shortBundleName } from "@/store/bundle-logic";
import { selectSlot } from "@/store/item-store";
import type { BundleName, RoomName } from "@/types";
import { For } from "solid-js";
import BundleCard from "./atoms/BundleCard";
import BundleIcon from "./atoms/BundleIcon";
import Button from "./atoms/Button";

interface Props {
	room: RoomName;
	slotIndex: number;
	options: readonly BundleName[];
}

export default function SlotPicker(props: Props) {
	return (
		<BundleCard title="Which bundle is here?" class="shadow-lg">
			<div class="flex flex-col gap-2 p-1">
				<For each={props.options}>
					{(bundle) => (
						<Button
							onClick={() => selectSlot(props.room, props.slotIndex, bundle)}
						>
							<BundleIcon bundle={bundle} />
							{shortBundleName(bundle)}
						</Button>
					)}
				</For>
			</div>
		</BundleCard>
	);
}
