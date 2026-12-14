import { describe, expect, it } from "vitest";
import { matchesSearch, seasonItems, seasonPlan } from "./season-logic";

const noSelections = { slots: {}, pools: {} };
const names = (items: { item: unknown }[]) =>
	items.map((o) =>
		typeof o.item === "string" ? o.item : (o.item as { item: string }).item,
	);

describe("season plan", () => {
	it("puts items that leave after this season on top, and everything else under its bundle", () => {
		const plan = seasonPlan(seasonItems("normal", noSelections, {}), "summer");

		expect(names(plan.leaving)).toContain("spice_berry");
		expect(names(plan.leaving)).not.toContain("grape");

		const summerForaging = plan.byBundle.find(
			([id]) => id === "summer_foraging",
		);
		expect(names(summerForaging?.[1] ?? [])).toEqual(["grape"]);
		expect(plan.byBundle.some(([id]) => id === "spring_foraging")).toBe(false);
		expect(plan.byBundle.some(([id]) => id === "construction")).toBe(true);
	});

	it("keeps checked items in place", () => {
		const plan = seasonPlan(
			seasonItems("normal", noSelections, {
				summer_foraging: ["spice_berry"],
				construction: ["wood:0"],
			}),
			"summer",
		);
		const leaving = plan.leaving.filter((o) => o.bundle === "summer_foraging");
		const construction = plan.byBundle.find(
			([id]) => id === "construction",
		)?.[1];

		expect(leaving.map((o) => o.stored)).toEqual([true, false]);
		expect(construction?.map((o) => o.stored).slice(0, 2)).toEqual([
			true,
			false,
		]);
	});

	it("leaves out unchecked items of completed bundles", () => {
		const plan = seasonPlan(
			seasonItems("normal", noSelections, {
				summer_foraging: ["grape", "spice_berry", "sweet_pea"],
			}),
			"summer",
		);
		const all = [
			...plan.leaving,
			...plan.byBundle.flatMap(([, items]) => items),
		];

		expect(
			all.filter((o) => o.bundle === "summer_foraging").every((o) => o.stored),
		).toBe(true);
	});
});

describe("search", () => {
	it("matches an item by name or by its bundle's name, ignoring case", () => {
		expect(matchesSearch("PARS", "parsnip", "spring_crops")).toBe(true);
		expect(matchesSearch("spring crops", "kale", "spring_crops")).toBe(true);
		expect(matchesSearch("melon", "kale", "spring_crops")).toBe(false);
	});
});
