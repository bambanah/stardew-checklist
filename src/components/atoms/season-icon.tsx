import { Season } from "@/types";
import type { JSX } from "@solidjs/web";

interface Props {
	season: Season;
	class?: JSX.ClassValue;
}

const SeasonIcon = (props: Props) => {
	const seasonIcons: Record<Season, JSX.Element> = {
		spring: (
			<img
				src="/images/spring-season-icon.png"
				class={["w-8 sm:w-6", props.class]}
				title="Spring"
			/>
		),
		summer: (
			<img
				src="/images/summer-season-icon.png"
				class={["w-8 sm:w-6", props.class]}
				title="Summer"
			/>
		),
		fall: (
			<img
				src="/images/fall-season-icon.png"
				class={["w-8 sm:w-6", props.class]}
				title="Fall"
			/>
		),
		winter: (
			<img
				src="/images/winter-season-icon.png"
				class={["w-8 sm:w-6", props.class]}
				title="Winter"
			/>
		),
	};
	return <span>{seasonIcons[props.season]}</span>;
};

export default SeasonIcon;
