export const convertHashrate = (hash: number, unit: string) => {
	switch (unit.toLowerCase()) {
		case "th/s":
		case "tsol/s":
			return hash * 10 ** 12;
		case "gh/s":
		case "gsol/s":
			return hash * 10 ** 9;
		case "mh/s":
		case "msol/s":
			return hash * 10 ** 6;
		case "kh/s":
		case "ksol/s":
			return hash * 10 ** 3;
		default:
			return hash;
	}
};