export interface Option {
	value: string;
	title: string;
};

export interface RadioGroupProps {
	name: string;
	options: Option[];
	selected: Option['value'];
	onChange?: (value: string) => void;
};