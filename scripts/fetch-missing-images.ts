import * as fs from "fs";
import { ITEMS } from "../src/constants/items";
import { itemImagePath } from "../src/image-paths";
import { Item } from "../src/types";

interface ImageInfoResponse {
	query: {
		pages: { imageinfo: { url: string }[] }[];
	};
}

const headers = { "User-Agent": "stardew-checklist-image-fetcher" };

const wikiImageName = (item: Item) =>
	`${(item.iconPath?.split("-") ?? item.name.split(" "))
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join("_")}.png`;

const downloadImage = async (
	localPath: string,
	imageName: string,
): Promise<string | void> => {
	const downloadUrl = await fetch(
		`https://stardewvalleywiki.com/mediawiki/api.php?action=query&prop=imageinfo&iiprop=url&format=json&titles=File:${imageName}`,
		{ headers },
	)
		.then((res) => res.json())
		.then((res: ImageInfoResponse) => {
			return Object.values(res["query"]["pages"])[0]["imageinfo"][0]["url"];
		})
		.catch(() => {
			console.error("Couldn't find download link for:", imageName);
		});

	if (!downloadUrl) return;

	const res = await fetch(downloadUrl, { headers });
	if (!res.ok) {
		throw new Error(`Request Failed With a Status Code: ${res.status}`);
	}

	fs.writeFileSync(localPath, Buffer.from(await res.arrayBuffer()));
	console.log("Downloaded:", localPath);
	return localPath;
};

const missingImages = Object.values(ITEMS as Record<string, Item>)
	.map((item) => ({
		localPath: `public${itemImagePath(item)}`,
		imageName: wikiImageName(item),
	}))
	.filter(({ localPath }) => !fs.existsSync(localPath));

for (const { localPath, imageName } of missingImages) {
	downloadImage(localPath, imageName);
}
