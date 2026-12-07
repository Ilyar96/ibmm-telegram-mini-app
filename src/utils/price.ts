export const priceInKopecks = (price: number): number =>
	Math.round(price * 100);

export const multiplyPrice = (price: number, quantity: number): number =>
	(priceInKopecks(price) * quantity) / 100;
