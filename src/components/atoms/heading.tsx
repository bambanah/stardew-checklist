import { Dynamic, type JSX } from "@solidjs/web";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps {
	level?: HeadingLevel;
	size?: Size;
	children: JSX.Element;
	class?: JSX.ClassValue;
}

const Heading = (props: HeadingProps) => {
	const sizeStyles: Record<Size, string> = {
		xs: "text-lg md:text-xl",
		sm: "text-xl md:text-2xl",
		md: "text-2xl md:text-4xl",
		lg: "text-3xl md:text-4xl",
		xl: "text-4xl md:text-6xl",
	};

	return (
		<Dynamic
			component={`h${props.level ?? 2}`}
			class={[sizeStyles[props.size ?? "md"], props.class ?? "font-serif"]}
		>
			{props.children}
		</Dynamic>
	);
};

export default Heading;
