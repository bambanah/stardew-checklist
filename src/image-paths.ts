import type { BundleName, Item } from "@/types";

export const toKebabCase = (name: string) =>
	name
		.replaceAll("'", "")
		.replaceAll(/[\s_]+/g, "-")
		.toLowerCase();

export const itemImagePath = (item: Pick<Item, "name" | "iconPath">) =>
	item.iconPath?.startsWith("/")
		? `/images${item.iconPath}`
		: `/images/items/${item.iconPath ?? toKebabCase(item.name)}.png`;

export const bundleImagePath = (bundle: BundleName) =>
	`/images/bundles/${toKebabCase(bundle)}.png`;
