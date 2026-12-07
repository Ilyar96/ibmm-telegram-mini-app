declare module '*.svg' {
	const SVG: React.FunctionComponent<React.SVGAttributes<SVGElement>>;
	export default SVG;
}

interface Window {
	Telegram?: {
		WebApp?: {
			initData?: string;
			BackButton?: {
				show(): void;
				hide(): void;
				onClick(callback: () => void): void;
				offClick(callback: () => void): void;
			};
		};
	};
	user?: {
		username: string;
		photoUrl: string;
	};
}
