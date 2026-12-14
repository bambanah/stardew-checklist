/* @refresh reload */
import { render } from "@solidjs/web";
import Home from "@/pages/home";

import "./index.css";

import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/patua-one/latin-400.css";
import "@fontsource/share-tech-mono/latin-400.css";

const root = document.getElementById("root");

if (!root) {
	throw new Error("Root element #root not found in index.html");
}

render(() => <Home />, root);
