export interface QuantityProps {
	classNames?: string;
	decrease(): void;
	increase(): void;
	isWithoutInput?: boolean;
	value: number;
	setValue?: (value: number) => void;
	isBtnsDisabledStatus?: boolean;
	disabled?: boolean;
	commitOnBlur?: boolean;
	maxValue?: number;
}