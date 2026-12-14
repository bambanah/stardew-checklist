import {
	createEffect,
	createRoot,
	createStore,
	type NoFn,
	type Store,
	type StoreSetter,
} from "solid-js";

export function persistentStore<T extends object>(
	name: string,
	init: NoFn<T>,
): [Store<T>, StoreSetter<T>] {
	const localState = localStorage.getItem(name);
	const initial: NoFn<T> = localState ? JSON.parse(localState) : init;

	return createRoot((): [Store<T>, StoreSetter<T>] => {
		const [state, setState] = createStore<T>(initial);

		createEffect(
			() => JSON.stringify(state),
			(json) => localStorage.setItem(name, json),
		);

		return [state, setState];
	});
}
