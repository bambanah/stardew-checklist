import * as fs from "fs";
import { ITEMS } from "../src/constants/items";
import { Item } from "../src/types";

interface ImageInfoResponse {
	query: {
		pages: { imageinfo: { url: string }[] }[];
	};
}

const headers = { "User-Agent": "stardew-checklist-image-fetcher" };

const downloadImage = async (localPath: string): Promise<string | void> => {
	const imageName = localPath.split("/").slice(-1);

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

const missingImages = Object.values(ITEMS)
	.map((item: Item) => item.iconPath ?? item.name.replaceAll(" ", "_"))
	.map(
		(imageName) =>
			`public/images${
				imageName.startsWith("/") ? imageName : `/items/${imageName}.png`
			}`,
	)
	.filter((imagePath) => {
		return !fs.existsSync(imagePath);
	});

for (const image of missingImages) {
	downloadImage(image);
}
