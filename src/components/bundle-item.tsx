import { ITEMS } from "@/constants/items";
import {
	isBundleComplete,
	isItemStored,
	storeItem,
	unstoreItem,
} from "@/store/item-store";
import type { BundleItem, BundleName, Item } from "@/types";
import { Portal, type JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import ItemBadge from "./item-badge";
import SeasonMarkers from "./season-markers";
import ItemTooltip from "./atoms/item-tooltip";

interface Props {
	bundleName: BundleName;
	item: BundleItem;
	slotFilled?: boolean;
}

export default function BundleItem(props: Props) {
	const itemId = () =>
		typeof props.item === "string" ? props.item : props.item.item;
	const itemStoreId = () =>
		typeof props.item === "string" ? props.item : (props.item.id ?? itemId());
	const quantity = () =>
		typeof props.item === "string" ? 1 : (props.item.quantity ?? 1);
	const quality = () =>
		typeof props.item === "string"
			? "regular"
			: (props.item.quality ?? "regular");

	const itemDetails = () => ITEMS[itemId()] as Item;

	const isStored = () => isItemStored(props.bundleName, itemStoreId());

	const isDone = () => isBundleComplete(props.bundleName) || props.slotFilled;

	const [tooltipStyle, setTooltipStyle] = createSignal<JSX.CSSProperties>();

	const showTooltip = (e: MouseEvent) => {
		e.preventDefault();

		if (e.type === "mouseleave") {
			setTooltipStyle(undefined);
			return;
		}

		const gapToCursor = 10;
		const rightMargin = 280;
		const nearRightEdge = e.pageX > document.body.clientWidth - rightMargin;

		setTooltipStyle({
			left: nearRightEdge ? "inherit" : `${e.pageX}px`,
			right: nearRightEdge
				? `${document.body.clientWidth - e.pageX}px`
				: "inherit",
			top: `${e.pageY + gapToCursor}px`,
		});
	};

	return (
		<>
			<button
				aria-pressed={isStored() ? "true" : "false"}
				onClick={() =>
					isStored()
						? unstoreItem(props.bundleName, itemStoreId())
						: storeItem(props.bundleName, itemStoreId())
				}
				class={[
					"group relative flex items-center justify-between gap-2 rounded-sm p-2 transition-[color,fill] duration-75 md:p-1",
					(isDone() || isStored()) && "fill-stone-500 text-stone-500",
				]}
				onMouseEnter={showTooltip}
				onPointerMove={(e) => showTooltip(e)}
				onMouseLeave={(e) => showTooltip(e)}
			>
				<ItemBadge
					itemName={itemDetails().name}
					iconPath={itemDetails().iconPath}
					quantity={quantity()}
					quality={quality()}
					itemStored={isStored()}
					bundleComplete={isDone()}
				/>
				<SeasonMarkers item={props.item} />
			</button>
			<Show when={tooltipStyle()}>
				{(style) => (
					<Portal>
						<ItemTooltip style={style()} item={itemDetails()} />
					</Portal>
				)}
			</Show>
		</>
	);
}
