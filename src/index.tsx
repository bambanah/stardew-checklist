/* @refresh reload */
import { render } from "@solidjs/web";
import Home from "@/pages/home";

import "./index.css";

const root = document.getElementById("root");

if (!root) {
	throw new Error("Root element #root not found in index.html");
}

render(() => <Home />, root);
