import {CoinsQuery} from './generated/graphql';

export type Coin = NonNullable<CoinsQuery['coins']>['coins'][number];

export type CoinsMap = Record<string, Coin>;

export type CoinProfit =
	| number
	| {
			ltc: number;
			doge: number;
	  };
