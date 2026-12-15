import type { JSX } from "@solidjs/web";
import BundleNameContainer from "./bundle-name-container";
import Display from "./display";

interface Props {
	title: JSX.Element;
	headerEnd?: JSX.Element;
	class?: JSX.ClassValue;
	children: JSX.Element;
}

const BundleCard = (props: Props) => {
	return (
		<div
			class={[
				"bundle-items-container box-content flex w-full flex-col gap-2 p-1 sm:w-[23rem]",
				props.class,
			]}
		>
			<BundleNameContainer>
				<Display level={3} size="sm">
					{props.title}
				</Display>
				{props.headerEnd}
			</BundleNameContainer>
			{props.children}
		</div>
	);
};

export default BundleCard;
