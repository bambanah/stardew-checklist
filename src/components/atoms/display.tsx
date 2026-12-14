import Heading, { HeadingProps } from "./heading";

const Display = (props: HeadingProps) => {
	return (
		<Heading class={["font-stardew font-bold", props.class]} size={props.size}>
			{props.children}
		</Heading>
	);
};

export default Display;
