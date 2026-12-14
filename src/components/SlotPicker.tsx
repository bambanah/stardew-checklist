import { BUNDLES } from "@/constants/bundles";
import { selectSlot } from "@/store/item-store";
import type { BundleName, RoomName } from "@/types";
import { For } from "solid-js";
import BundleIcon from "./atoms/BundleIcon";
import BundleNameContainer from "./atoms/BundleNameContainer";
import Button from "./atoms/Button";
import Display from "./atoms/Display";

interface Props {
	room: RoomName;
	slotIndex: number;
	options: readonly BundleName[];
}

export default function SlotPicker(props: Props) {
	return (
		<div class="bundle-items-container box-content flex w-full flex-col gap-2 p-1 shadow-lg sm:w-[23rem]">
			<BundleNameContainer>
				<Display size="sm">Which bundle is here?</Display>
			</BundleNameContainer>
			<div class="flex flex-col gap-2 p-1">
				<For each={props.options}>
					{(bundle) => (
						<Button
							onClick={() => selectSlot(props.room, props.slotIndex, bundle)}
						>
							<BundleIcon bundle={bundle} />
							{BUNDLES[bundle].name}
						</Button>
					)}
				</For>
			</div>
		</div>
	);
}
