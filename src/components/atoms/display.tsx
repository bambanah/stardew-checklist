import Heading, { HeadingProps } from "./heading";

const Display = (props: HeadingProps) => {
	return (
		<Heading
			class={["font-stardew font-bold", props.class]}
			level={props.level}
			size={props.size}
		>
			{props.children}
		</Heading>
	);
};

export default Display;
