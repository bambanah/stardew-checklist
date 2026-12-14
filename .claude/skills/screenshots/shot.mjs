import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const [url, out, statePath] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 820 } });
if (statePath) {
	const state = JSON.parse(readFileSync(statePath, "utf8"));
	await page.addInitScript((entries) => {
		for (const [key, value] of Object.entries(entries)) {
			localStorage.setItem(key, JSON.stringify(value));
		}
	}, state);
}
await page.goto(url);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: out });
await browser.close();
