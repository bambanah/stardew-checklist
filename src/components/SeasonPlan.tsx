import { getOutstandingItems } from "@/store/item-store";
import { shortBundleName } from "@/store/bundle-logic";
import { seasonPlan } from "@/store/season-logic";
import { searchQuery } from "@/store/settings-store";
import type { Season } from "@/types";
import { For, Show } from "solid-js";
import BundleItem from "./BundleItem";
import Display from "./atoms/Display";

interface Props {
	season: Season;
}

const capitalise = (season: Season) =>
	season.charAt(0).toUpperCase() + season.slice(1);

export default function SeasonPlan(props: Props) {
	const plan = () =>
		seasonPlan(getOutstandingItems(), props.season, searchQuery());

	return (
		<div class="border-menu bundle-background flex flex-col gap-6 p-3 md:p-4">
			<Show
				when={plan().count > 0}
				fallback={
					<p class="py-8 text-center font-display text-lg text-stone-700">
						Nothing left to collect in {capitalise(props.season)}.
					</p>
				}
			>
				<Show when={plan().leaving.length > 0}>
					<section class="flex flex-col gap-2">
						<Display size="sm">
							Won't be available again until next {capitalise(props.season)}
						</Display>
						<div class="flex flex-wrap gap-2">
							<For each={plan().leaving}>
								{(entry) => (
									<div class="bundle-items-container flex flex-col items-center p-1">
										<BundleItem item={entry.item} bundleName={entry.bundle} />
										<span class="max-w-24 text-center font-display text-xs text-stone-700">
											{shortBundleName(entry.bundle)}
										</span>
									</div>
								)}
							</For>
						</div>
					</section>
				</Show>
				<Show when={plan().byBundle.length > 0}>
					<section class="flex flex-col gap-2">
						<Display size="sm">
							{plan().leaving.length > 0
								? `Also available in ${capitalise(props.season)}`
								: `Available in ${capitalise(props.season)}`}
						</Display>
						<div class="flex flex-wrap gap-3">
							<For each={plan().byBundle}>
								{([bundle, entries]) => (
									<div class="bundle-items-container flex flex-col gap-1 p-2">
										<Display size="sm">{shortBundleName(bundle)}</Display>
										<div class="flex flex-wrap gap-1">
											<For each={entries}>
												{(entry) => (
													<BundleItem item={entry.item} bundleName={bundle} />
												)}
											</For>
										</div>
									</div>
								)}
							</For>
						</div>
					</section>
				</Show>
			</Show>
		</div>
	);
}
