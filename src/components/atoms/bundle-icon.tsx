import { bundleImagePath } from "@/image-paths";
import type { BundleName } from "@/types";

interface Props {
	bundle: BundleName;
}

const BundleIcon = (props: Props) => {
	return (
		<img
			src={bundleImagePath(props.bundle)}
			width={32}
			height={32}
			class="h-8 w-8 rendering-pixelated"
			alt=""
		/>
	);
};

export default BundleIcon;
