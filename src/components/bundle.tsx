import {
	filledSlots,
	isSlotFilled,
	shortBundleName,
	slotAlternatives,
} from "@/store/bundle-logic";
import {
	activeVariant,
	bundleMatchesSearch,
	isBundleComplete,
	storedItemsIn,
} from "@/store/item-store";
import { matchesSearch } from "@/store/season-logic";
import { searchQuery } from "@/store/settings-store";
import type { BundleName } from "@/types";
import { FaSolidCircleCheck } from "solid-icons/fa";
import { For, Show } from "solid-js";
import BundleItem from "./bundle-item";
import BundleCard from "./atoms/bundle-card";
import Button from "./atoms/button";
import ProgressBar from "./atoms/progress-bar";

interface Props {
	id: BundleName;
	onReselect?: () => void;
}

export default function Bundle(props: Props) {
	const variant = () => activeVariant(props.id);
	const filled = () => filledSlots(variant(), storedItemsIn(props.id));
	const shown = () => variant().items_shown ?? variant().items.length;

	const filteredSlots = () =>
		variant().items.filter((slot) =>
			slotAlternatives(slot).some((item) =>
				matchesSearch(searchQuery(), item, props.id),
			),
		);

	return (
		<Show when={bundleMatchesSearch(props.id)}>
			<BundleCard
				class={[
					"transition-[border,background-color,box-shadow]",
					isBundleComplete(props.id) ? "shadow-none" : "shadow-lg",
				]}
				title={`${shortBundleName(props.id)} (${filled()}/${variant().items_required})`}
				headerEnd={
					<div class="flex items-center gap-2">
						{props.onReselect && (
							<Button class="text-sm" onClick={() => props.onReselect?.()}>
								Change
							</Button>
						)}
						{isBundleComplete(props.id) && (
							<FaSolidCircleCheck
								size="20"
								class="fill-green-700 dark:fill-green-400"
							/>
						)}
					</div>
				}
			>
				<Show when={shown() < variant().items.length}>
					<p class="text-center font-display text-stone-700">
						{shown()} of these {variant().items.length} appear in your save
					</p>
				</Show>

				<div
					class={[
						"transition-[max-height,opacity]",
						isBundleComplete(props.id) ? "opacity-25" : "",
					]}
				>
					<ProgressBar value={filled()} max={variant().items_required} />
				</div>
				<div class="flex flex-wrap justify-center gap-1">
					<Show when={filteredSlots().length > 0}>
						<For each={filteredSlots()}>
							{(slot) =>
								slotAlternatives(slot).length > 1 ? (
									<div class="relative mt-2 flex flex-wrap justify-center gap-1 rounded-md border-2 border-dashed border-[#bc6131] px-1 pt-2">
										<span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#fab05a] px-1 font-display text-sm text-stone-700">
											one of
										</span>
										<For each={slotAlternatives(slot)}>
											{(item) => (
												<BundleItem
													item={item}
													bundleName={props.id}
													slotFilled={isSlotFilled(
														slot,
														storedItemsIn(props.id),
													)}
												/>
											)}
										</For>
									</div>
								) : (
									<BundleItem
										item={slotAlternatives(slot)[0]}
										bundleName={props.id}
									/>
								)
							}
						</For>
					</Show>
				</div>
			</BundleCard>
		</Show>
	);
}
