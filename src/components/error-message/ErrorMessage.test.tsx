import {render, screen} from '@testing-library/react';
import {ErrorMessage} from './ErrorMessage';

describe('ErrorMessage', () => {
	it('shows an error message', () => {
		render(<ErrorMessage />);

		expect(
			screen.getByText('Произошла ошибка, попробуйте перезагрузить страницу'),
		).toBeInTheDocument();
	});
});
