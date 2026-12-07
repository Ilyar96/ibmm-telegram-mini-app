export interface InputProps extends React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> {
	label?: {
		text: string;
		id: string;
		offset: number;
	};
	setValue?: (value: string) => void;
};