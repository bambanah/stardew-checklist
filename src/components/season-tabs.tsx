import { SEASONS } from "@/constants/seasons";
import { getSeasonItems } from "@/store/item-store";
import { seasonPlan } from "@/store/season-logic";
import {
	bundleMode,
	searchQuery,
	setBundleMode,
	setFilterSeason,
	setSearchQuery,
	setSveBundles,
	settingsStore,
} from "@/store/settings-store";
import { For, Show } from "solid-js";
import Button from "./atoms/button";
import SeasonIcon from "./atoms/season-icon";

const tabClass = (active: boolean) => [
	"flex flex-col items-center justify-center gap-1 rounded-t-lg border-4 border-b-0 border-[#853605] px-2 py-2 font-display sm:flex-row sm:gap-2 sm:px-4 sm:text-lg",
	active ? "bg-[#ffd284]" : "bg-[#d68f54] opacity-70 hover:opacity-90",
];

export default function SeasonTabs() {
	const [settings] = settingsStore;

	return (
		<div class="flex flex-col-reverse gap-2 px-2">
			<div class="grid grid-cols-5 gap-1 sm:flex sm:flex-wrap">
				<button
					class={tabClass(!settings.filterSeason)}
					onClick={() => setFilterSeason()}
				>
					All<span class="hidden sm:inline"> bundles</span>
				</button>
				<For each={SEASONS}>
					{(season) => (
						<button
							class={tabClass(settings.filterSeason === season)}
							onClick={() => setFilterSeason(season)}
						>
							<SeasonIcon season={season} />
							<span aria-hidden="true" class="hidden capitalize sm:inline">
								{season}
							</span>
							<span class="rounded-full bg-stone-800 px-1.5 text-xs text-white sm:px-2">
								{seasonPlan(getSeasonItems(), season, searchQuery()).count}
							</span>
						</button>
					)}
				</For>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<input
					type="search"
					value={searchQuery()}
					onInput={(e) => setSearchQuery(e.currentTarget.value)}
					placeholder="Find an item or bundle…"
					class="min-w-0 basis-full rounded-md border-4 border-[#853605] bg-[#fff3d6] px-3 py-1.5 font-display text-stone-800 placeholder:text-stone-500 focus:outline-none sm:flex-1 sm:basis-0 lg:max-w-md"
				/>
				<For each={["normal", "remixed"] as const}>
					{(mode) => (
						<Button
							onClick={() => setBundleMode(mode)}
							class={[
								(bundleMode() === "remixed") !== (mode === "remixed") &&
									"opacity-50",
							]}
						>
							{mode === "normal" ? "Normal" : "Remixed"}
						</Button>
					)}
				</For>
				<Show when={bundleMode() !== "remixed"}>
					<label class="flex cursor-pointer items-center gap-2 rounded-md border-4 border-[#853605] bg-[#ffd284] px-2 py-1 font-display text-stone-800">
						<input
							type="checkbox"
							checked={bundleMode() === "sve"}
							onChange={(e) => setSveBundles(e.currentTarget.checked)}
							class="size-4 accent-[#853605]"
						/>
						<span title="Stardew Valley Expanded">SVE bundles</span>
					</label>
				</Show>
			</div>
		</div>
	);
}
