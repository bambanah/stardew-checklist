import { ITEMS } from "@/constants/items";
import type { BundleItem } from "@/types";
import { For, Show } from "solid-js";

interface Props {
	item: BundleItem;
}

export default function SeasonMarkers(props: Props) {
	const seasons = () =>
		ITEMS[typeof props.item === "string" ? props.item : props.item.item]
			.seasons;

	return (
		<Show when={seasons().length > 0 && seasons().length < 4}>
			<div class="pointer-events-none absolute top-1 right-0 flex flex-col gap-px">
				<For each={seasons()}>
					{(season) => (
						<img
							src={`/images/${season}-season-icon.png`}
							width={48}
							height={32}
							alt={season}
							class="w-3.5 drop-shadow rendering-pixelated"
						/>
					)}
				</For>
			</div>
		</Show>
	);
}
