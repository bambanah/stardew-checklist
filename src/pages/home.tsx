import RoomSection from "@/components/room-section";
import SeasonPlan from "@/components/season-plan";
import SeasonTabs from "@/components/season-tabs";
import Display from "@/components/atoms/display";
import { ROOMS } from "@/constants/rooms";
import Layout from "@/layouts/layout";
import { roomMatchesSearch } from "@/store/item-store";
import { isSearching, settingsStore } from "@/store/settings-store";
import { RoomName } from "@/types";
import { For, Show } from "solid-js";

export default function Home() {
	const [settings] = settingsStore;

	return (
		<Layout>
			<div class="mx-auto py-8 text-center">
				<Display
					size="xl"
					class="text-stone-100 drop-shadow-[2px_2px_4px_rgba(0,0,0,0.8)]"
				>
					Bundle Checklist
				</Display>
			</div>
			<SeasonTabs />
			<Show
				when={settings.filterSeason}
				fallback={
					<div class="flex flex-col gap-4">
						<For each={Object.entries(ROOMS)}>
							{([id, room]) => (
								<Show
									when={!isSearching() || roomMatchesSearch(id as RoomName)}
								>
									<RoomSection room={{ ...room, id: id as RoomName }} />
								</Show>
							)}
						</For>
						<Show
							when={
								isSearching() &&
								!Object.keys(ROOMS).some((id) =>
									roomMatchesSearch(id as RoomName),
								)
							}
						>
							<p class="border-menu bundle-background p-6 text-center font-display text-lg">
								No items or bundles match your search.
							</p>
						</Show>
					</div>
				}
			>
				{(season) => <SeasonPlan season={season()} />}
			</Show>
		</Layout>
	);
}
