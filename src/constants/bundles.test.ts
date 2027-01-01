import { BUNDLES } from "@/constants/bundles";
import { ROOMS } from "@/constants/rooms";
import type { Bundle, Room } from "@/types";
import { expect, it } from "vitest";

it("keeps every bundle variant and pool room internally consistent", () => {
	for (const [id, bundle] of Object.entries<Bundle>(BUNDLES)) {
		for (const variant of [
			{ ...bundle, ...bundle.sve },
			bundle,
			{ ...bundle, ...bundle.remixed },
		]) {
			const shown = variant.items_shown ?? variant.items.length;
			expect(variant.items_required, id).toBeLessThanOrEqual(shown);
			expect(shown, id).toBeLessThanOrEqual(variant.items.length);
		}
	}
	for (const [id, room] of Object.entries<Room>(ROOMS)) {
		if (room.remixed && "pool" in room.remixed) {
			expect(room.remixed.pick, id).toBeLessThan(room.remixed.pool.length);
		}
	}
});
