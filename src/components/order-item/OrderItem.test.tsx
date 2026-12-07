import {render, screen} from '@testing-library/react';
import {OrderItem} from './OrderItem';
import {mockMiners} from '__tests__/fixtures/miners';

describe('OrderItem', () => {
	it('renders miner details, quantity and total price', () => {
		const miner = mockMiners[0];
		render(<OrderItem miner={miner} quantity={2} />);

		expect(
			screen.getByText(`${miner.manufacturer} ${miner.modelName}`),
		).toBeInTheDocument();
		expect(screen.getByText(miner.formattedModelHashrate)).toBeInTheDocument();
		expect(screen.getByText('2')).toBeInTheDocument();
		expect(screen.getByText('70 000 ₽')).toBeInTheDocument();
	});
});
