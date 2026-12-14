import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement>;

const Button = (props: Props) => {
	const rest = omit(props, "class");

	return (
		<button
			class={[
				"border-button flex items-center gap-2 px-2 py-1 font-stardew font-bold transition-opacity duration-75 sm:px-1 sm:py-0",
				props.class,
			]}
			{...rest}
		/>
	);
};

export default Button;
