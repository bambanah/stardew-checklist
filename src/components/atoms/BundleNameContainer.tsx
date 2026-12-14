import type { JSX } from "@solidjs/web";

interface Props {
	children: JSX.Element | JSX.Element[];
}

const BundleNameContainer = (props: Props) => {
	return (
		<div class="bundle-name-background flex items-center justify-between px-1">
			{props.children}
		</div>
	);
};

export default BundleNameContainer;
