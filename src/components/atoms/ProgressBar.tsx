import type { JSX } from "@solidjs/web";

interface Props {
	value: number;
	max: number;
	class?: JSX.ClassValue;
}

const ProgressBar = (props: Props) => {
	return (
		<div class={["border-progress w-full transition-opacity", props.class]}>
			<div
				class="h-2 bg-[#158efc] transition-[width]"
				style={{
					width: `${(props.value / props.max) * 100}%`,
				}}
			/>
		</div>
	);
};

export default ProgressBar;
