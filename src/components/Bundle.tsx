import { BUNDLES } from "@/constants/bundles";
import { filledSlots, storeId } from "@/store/bundle-logic";
import {
	activeVariant,
	getItemSeasons,
	isBundleComplete,
	storedItemsIn,
} from "@/store/item-store";
import { settingsStore } from "@/store/settings-store";
import type {
	BundleItem as BundleItemType,
	BundleName,
	BundleSlot,
} from "@/types";
import { FaSolidCircleCheck } from "solid-icons/fa";
import { For, Show } from "solid-js";
import BundleItem from "./BundleItem";
import BundleNameContainer from "./atoms/BundleNameContainer";
import Button from "./atoms/Button";
import Display from "./atoms/Display";
import ProgressBar from "./atoms/ProgressBar";

interface Props {
	id: BundleName;
	onChange?: () => void;
}

const isGroup = (
	slot: BundleSlot,
): slot is { one_of: readonly BundleItemType[] } =>
	typeof slot === "object" && "one_of" in slot;

export default function Bundle(props: Props) {
	const [settings] = settingsStore;

	const variant = () => activeVariant(props.id);
	const filled = () => filledSlots(variant(), storedItemsIn(props.id));
	const shown = () => variant().items_shown ?? variant().items.length;

	const matchesSeason = (item: BundleItemType) =>
		!settings.filterSeason ||
		(!settings.filterSeasonExclusive && getItemSeasons(item).length === 0) ||
		getItemSeasons(item).includes(settings.filterSeason);

	const filteredSlots = () =>
		variant().items.filter((slot) =>
			(isGroup(slot) ? slot.one_of : [slot]).some(matchesSeason),
		);

	const isGroupFilled = (group: readonly BundleItemType[]) =>
		group.some((item) => storedItemsIn(props.id).includes(storeId(item)));

	return (
		<div
			class={[
				"bundle-items-container box-content flex w-full flex-col gap-2 p-1 transition-[border,background-color,box-shadow] sm:w-[23rem]",
				isBundleComplete(props.id) ? "shadow-none" : "shadow-lg",
			]}
		>
			<BundleNameContainer>
				<Display size="sm">
					{BUNDLES[props.id].name.replace(" Bundle", "")} ({filled().toString()}
					/{variant().items_required.toString()})
				</Display>
				<div class="flex items-center gap-2">
					{props.onChange && (
						<Button class="text-sm" onClick={() => props.onChange?.()}>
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
			</BundleNameContainer>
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
				<Show
					when={filteredSlots().length > 0}
					fallback={
						<div class="flex h-[89px] items-center justify-center font-display text-stone-500">
							Nothing in {settings.filterSeason}...
						</div>
					}
				>
					<For each={filteredSlots()}>
						{(slot) =>
							isGroup(slot) ? (
								<div class="relative mt-2 flex flex-wrap justify-center gap-1 rounded-md border-2 border-dashed border-[#bc6131] px-1 pt-2">
									<span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#fab05a] px-1 font-display text-sm text-stone-700">
										one of
									</span>
									<For each={slot.one_of}>
										{(item) => (
											<BundleItem
												item={item}
												bundleName={props.id}
												slotFilled={isGroupFilled(slot.one_of)}
											/>
										)}
									</For>
								</div>
							) : (
								<BundleItem item={slot} bundleName={props.id} />
							)
						}
					</For>
				</Show>
			</div>
		</div>
	);
}
