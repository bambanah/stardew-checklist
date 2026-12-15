import { itemImagePath } from "@/image-paths";
import { Quality } from "@/types";
import type { JSX } from "@solidjs/web";
import ItemIcon from "./atoms/item-icon";

interface Props {
	itemName: string;
	iconPath?: string;
	quality?: Quality;
	quantity?: number;
	class?: JSX.ClassValue;
	itemStored?: boolean;
	bundleComplete?: boolean;
}

const ItemBadge = (props: Props) => {
	const url = () =>
		itemImagePath({ name: props.itemName, iconPath: props.iconPath });

	const shouldFade = () => props.itemStored || props.bundleComplete;

	return (
		<div class="flex w-20 flex-col items-center">
			<div
				class={[
					"relative h-[57px] w-[57px] transition-colors",
					shouldFade() ? "item-container-empty" : "item-container-full",
					props.class,
				]}
			>
				<ItemIcon imgSrc={url()} shouldFade={shouldFade()} />
				{props.quality && props.quality !== "regular" && (
					<img
						class="absolute -bottom-0 -left-0 w-[40px]"
						src={`/images/${props.quality}-quality-icon.png`}
						width={48}
						height={48}
						alt={`${props.quality[0].toUpperCase()}${props.quality.slice(1)} quality`}
					/>
				)}
				{props.itemStored && (
					<img
						class="absolute top-0 z-10 m-auto w-[48px] opacity-40 rendering-pixelated"
						src={`/images/cross.png`}
						width={14}
						height={15}
						alt=""
					/>
				)}
				{props.quantity && props.quantity > 1 && (
					<span
						class={[
							"absolute -bottom-[6px] left-0 flex h-full w-full items-end justify-end font-mono text-xl font-bold text-stone-100",
							shouldFade() && "saturate-50",
						]}
						style={{
							"text-shadow": ["1px 1px", "-1px 1px", "1px -1px", "-1px -1px"]
								.map(
									(pos) =>
										`${pos} 2px rgba(0,0,0,${shouldFade() ? "0.4" : "0.8"})`,
								)
								.join(", "),
						}}
					>
						{props.quantity}
					</span>
				)}
			</div>
			<p class="w-24 overflow-hidden px-1 font-display text-ellipsis whitespace-nowrap">
				{props.itemName}
			</p>
		</div>
	);
};

export default ItemBadge;
