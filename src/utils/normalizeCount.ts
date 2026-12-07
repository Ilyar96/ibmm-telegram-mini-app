export const normalizeCount = (count: number): number =>
	Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1;
