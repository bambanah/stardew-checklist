import { describe, expect, it } from "vitest";
import { matchesSearch, outstandingItems, seasonPlan } from "./season-logic";

const noSelections = { slots: {}, pools: {} };
const names = (items: { item: unknown }[]) =>
	items.map((o) =>
		typeof o.item === "string" ? o.item : (o.item as { item: string }).item,
	);

describe("season plan", () => {
	it("puts items that leave after this season on top, and everything else under its bundle", () => {
		const plan = seasonPlan(
			outstandingItems("normal", noSelections, {}),
			"summer",
		);

		expect(names(plan.leaving)).toContain("spice_berry");
		expect(names(plan.leaving)).not.toContain("grape");

		const summerForaging = plan.byBundle.find(
			([id]) => id === "summer_foraging",
		);
		expect(names(summerForaging?.[1] ?? [])).toEqual(["grape"]);
		expect(plan.byBundle.some(([id]) => id === "spring_foraging")).toBe(false);
		expect(plan.byBundle.some(([id]) => id === "construction")).toBe(true);
	});

	it("leaves out stored items and completed bundles", () => {
		const plan = seasonPlan(
			outstandingItems("normal", noSelections, {
				summer_foraging: ["grape", "spice_berry", "sweet_pea"],
				summer_crops: ["tomato"],
			}),
			"summer",
		);
		const all = [
			...plan.leaving,
			...plan.byBundle.flatMap(([, items]) => items),
		];

		expect(all.some((o) => o.bundle === "summer_foraging")).toBe(false);
		expect(names(all.filter((o) => o.bundle === "summer_crops"))).not.toContain(
			"tomato",
		);
	});
});

describe("search", () => {
	it("matches an item by name or by its bundle's name, ignoring case", () => {
		expect(matchesSearch("PARS", "parsnip", "spring_crops")).toBe(true);
		expect(matchesSearch("spring crops", "kale", "spring_crops")).toBe(true);
		expect(matchesSearch("melon", "kale", "spring_crops")).toBe(false);
	});
});
