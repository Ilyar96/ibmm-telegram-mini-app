const groupThousands = (integer: string): string =>
	integer.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export const formatNumber = (number: number, maximumFractionDigits?: number): string => {
	if (maximumFractionDigits === undefined) {
		const [integer, ...fraction] = number.toString().split(".");

		return [groupThousands(integer), ...fraction].join(".");
	}

	// toFixed, в отличие от toString, не переходит на экспоненциальную запись
	// для малых чисел (1.2e-7), которые встречаются в наградах в монетах
	const [integer, fraction = ""] = number.toFixed(maximumFractionDigits).split(".");
	const trimmedFraction = fraction.replace(/0+$/, "");
	const result = trimmedFraction
		? `${groupThousands(integer)}.${trimmedFraction}`
		: groupThousands(integer);

	return result === "-0" ? "0" : result;
};

export const parseFormattedNumber = (formattedNumber: string): number => {
	return +formattedNumber.replace(/[\s]/g, "");
};