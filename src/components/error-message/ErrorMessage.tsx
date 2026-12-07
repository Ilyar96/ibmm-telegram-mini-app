import {FC} from 'react';

export const ErrorMessage: FC = () => {
	return (
		<div className="error-message">
			<div className="error-message__text">
				Произошла ошибка, попробуйте перезагрузить страницу
			</div>
		</div>
	);
};
