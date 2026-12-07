import {FC} from 'react';

export const ErrorMessage: FC = () => {
	return (
		<div data-testid="error-message" className="error-message">
			<div className="error-message__text">
				Произошла ошибка, попробуйте перезагрузить страницу
			</div>
		</div>
	);
};
