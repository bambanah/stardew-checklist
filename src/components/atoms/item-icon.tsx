interface Props {
	imgSrc: string;
	shouldFade?: boolean;
}

const ItemIcon = (props: Props) => {
	return (
		<img
			src={props.imgSrc}
			width={48}
			height={48}
			class={[
				"w-full transition-opacity rendering-pixelated",
				props.shouldFade && "opacity-50",
			]}
			alt=""
		/>
	);
};

export default ItemIcon;
