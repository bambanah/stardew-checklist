import type { JSX } from "@solidjs/web";

interface Props {
	title?: string;
	children: JSX.Element | JSX.Element[];
}

const Layout = (props: Props) => {
	return (
		<>
			<main class="mx-auto w-full max-w-7xl pb-4 sm:px-4">
				{props.children}
			</main>
		</>
	);
};

export default Layout;
