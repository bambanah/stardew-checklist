import { shortBundleName } from "@/store/bundle-logic";
import { togglePoolBundle } from "@/store/item-store";
import type { BundleName, RoomName } from "@/types";
import { For } from "solid-js";
import BundleCard from "./atoms/bundle-card";
import BundleIcon from "./atoms/bundle-icon";
import Button from "./atoms/button";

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
