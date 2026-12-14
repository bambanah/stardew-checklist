import { shortBundleName } from "@/store/bundle-logic";
import { togglePoolBundle } from "@/store/item-store";
import type { BundleName, RoomName } from "@/types";
import { For } from "solid-js";
import BundleCard from "./atoms/BundleCard";
import BundleIcon from "./atoms/BundleIcon";
import Button from "./atoms/Button";

interface Props {
	room: RoomName;
	remaining: number;
	unselected: readonly BundleName[];
}

export default function PoolPicker(props: Props) {
	return (
		<BundleCard
			title={`Pick ${props.remaining} more bundle${props.remaining === 1 ? "" : "s"}`}
			class="shadow-lg"
		>
			<div class="flex flex-wrap justify-center gap-2 p-1">
				<For each={props.unselected}>
					{(bundle) => (
						<Button onClick={() => togglePoolBundle(props.room, bundle)}>
							<BundleIcon bundle={bundle} />
							{shortBundleName(bundle)}
						</Button>
					)}
				</For>
			</div>
		</BundleCard>
	);
}
