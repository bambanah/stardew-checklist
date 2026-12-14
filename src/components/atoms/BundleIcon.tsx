import type { BundleName } from "@/types";

interface Props {
	bundle: BundleName;
}

const BundleIcon = (props: Props) => {
	return (
		<img
			src={`/images/bundles/${props.bundle}.png`}
			class="h-8 w-8 rendering-pixelated"
			alt=""
		/>
	);
};

export default BundleIcon;
