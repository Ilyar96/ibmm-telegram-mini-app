import { ReactNode } from "react";

export interface ButtonProps extends React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement> {
	children: ReactNode;
	size?: "sm" | "md" | "lg";
	appearance?: "primary" | "secondary" | "danger" | "outlined" | "text";
	fullWidth?: boolean;
}