import { Option } from "../Radio.props";

export interface OptionProps {
	value: Option['value'];
	title: Option['title'];
	selected: Option['value'];
	groupName: string;
	onChange?: (value: string) => void;
};