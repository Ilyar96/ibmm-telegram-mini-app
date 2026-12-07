export const getMinerImageUrl = (modelName: string) =>
	`/miners/${encodeURIComponent(modelName.toLowerCase().replaceAll('+', 'plus'))}.jpg`;
