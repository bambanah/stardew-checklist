import { BUNDLES } from "@/constants/bundles";
import { remixedSelections, togglePoolBundle } from "@/store/item-store";
import type { BundleName, RoomName } from "@/types";
import { For } from "solid-js";
import BundleIcon from "./atoms/BundleIcon";
import BundleNameContainer from "./atoms/BundleNameContainer";
import Button from "./atoms/Button";
import Display from "./atoms/Display";

interface Props {
	room: RoomName;
	remaining: number;
	pool: readonly BundleName[];
}

export default function PoolPicker(props: Props) {
	const [selections] = remixedSelections;

	const unselected = () =>
		props.pool.filter(
			(bundle) => !selections.pools[props.room]?.includes(bundle),
		);

	return (
		<div class="bundle-items-container box-content flex w-full flex-col gap-2 p-1 shadow-lg sm:w-[23rem]">
			<BundleNameContainer>
				<Display size="sm">
					Pick {props.remaining} more bundle{props.remaining === 1 ? "" : "s"}
				</Display>
			</BundleNameContainer>
			<div class="flex flex-wrap justify-center gap-2 p-1">
				<For each={unselected()}>
					{(bundle) => (
						<Button
							disabled={props.remaining === 0}
							class={props.remaining === 0 && "opacity-50"}
							onClick={() => togglePoolBundle(props.room, bundle)}
						>
							<BundleIcon bundle={bundle} />
							{BUNDLES[bundle].name.replace(" Bundle", "")}
						</Button>
					)}
				</For>
			</div>
		</div>
	);
}
