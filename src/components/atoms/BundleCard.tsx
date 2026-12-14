import type { JSX } from "@solidjs/web";
import BundleNameContainer from "./BundleNameContainer";
import Display from "./Display";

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
				<Display size="sm">{props.title}</Display>
				{props.headerEnd}
			</BundleNameContainer>
			{props.children}
		</div>
	);
};

export default BundleCard;
