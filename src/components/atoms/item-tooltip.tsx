import { Item } from "@/types";
import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

interface Props {
	item: Item;
	style?: JSX.CSSProperties;
}

const ItemTooltip = (props: Props) => {
	const sources = () => props.item.source.split(";");

	return (
		<div
			style={props.style}
			class="absolute top-10 z-50 box-border block max-w-[18rem] min-w-[10rem] flex-col gap-2 border-tooltip p-1 pt-0 text-left font-display font-light whitespace-pre-line text-stone-800 shadow-xl"
		>
			<h2 class="text-lg font-semibold">{props.item.name}</h2>

			{sources().length > 0 && sources()[0].length > 0 && (
				<div>
					<h3>Source{sources().length > 1 && "s"}:</h3>
					<hr class="border-t-stone-800" />
					{sources().length > 1 ? (
						<ul class="list-inside list-disc">
							<For each={sources()}>{(ln) => <li>{ln.trim()}</li>}</For>
						</ul>
					) : (
						<p>{sources()[0]}</p>
					)}
				</div>
			)}
		</div>
	);
};

export default ItemTooltip;
