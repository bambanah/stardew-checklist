import { BUNDLES } from "@/constants/bundles";
import { ROOMS } from "@/constants/rooms";
import type { Bundle, BundleVariant, Room } from "@/types";
import { describe, expect, it } from "vitest";

const variants = Object.entries(BUNDLES as Record<string, Bundle>).flatMap(
	([id, bundle]) => {
		const variants: [string, BundleVariant][] = [[`${id} normal`, bundle]];
		if (bundle.remixed) {
			variants.push([`${id} remixed`, { ...bundle, ...bundle.remixed }]);
		}
		return variants;
	},
);

const remixedRoomBundles = Object.entries(
	ROOMS as Record<string, Room>,
).flatMap(([roomId, room]) => {
	if (!room.remixed) return [];
	const bundles =
		"slots" in room.remixed ? room.remixed.slots.flat() : room.remixed.pool;
	return bundles.map((bundle) => [roomId, bundle] as const);
});

describe("bundle data", () => {
	it.each(variants)(
		"%s requires no more items than it shows or has",
		(_, variant) => {
			const shown = variant.items_shown ?? variant.items.length;
			expect(variant.items_required).toBeLessThanOrEqual(shown);
			expect(shown).toBeLessThanOrEqual(variant.items.length);
		},
	);

	it.each(remixedRoomBundles)(
		"%s references existing bundle %s",
		(_, bundle) => {
			expect(BUNDLES).toHaveProperty([bundle]);
		},
	);

	it.each(
		Object.entries(ROOMS as Record<string, Room>).flatMap(([roomId, room]) =>
			room.remixed && "pool" in room.remixed
				? [[roomId, room.remixed] as const]
				: [],
		),
	)("%s picks fewer bundles than its pool holds", (_, remixed) => {
		expect(remixed.pick).toBeLessThan(remixed.pool.length);
	});
});
