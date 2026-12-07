import { CalculationResult } from "@/types/calc";
import { CoinProfit, CoinsMap } from "@/types/coins";
import { Miner } from "@/types/miner";

export const hasMinerCoins = (miner: Miner, coinsData: CoinsMap): boolean => {
	if (miner.miningCoin.toLowerCase() === 'doge+ltc') {
		return Boolean(coinsData['DOGE'] && coinsData['LTC']);
	}

	return Boolean(coinsData[miner.miningCoin]);
};

export const calcMinerCoinProfit = (hashrate: number, rewardBlock: number, difficulty: number) => {
	const time = 60 * 60 * 24; // 1 day

	const profit = (hashrate * rewardBlock * time) / (difficulty * 2 ** 32);

	return profit;
};

export const calculateMinerProfit = (
	miner: Miner,
	coinsData: CoinsMap,
	rublePrice: number,
	electricityPrice: number,
	count: number,
	time: number,
	commissionPercent: number
): CalculationResult => {
	let income = 0;
	let dailyCoinProfit: CoinProfit = 0;

	if (miner.miningCoin.toLowerCase() === 'doge+ltc') {
		const dogeData = coinsData['DOGE'];
		const ltcData = coinsData['LTC'];

		const dailyDogeProfit = calcMinerCoinProfit(
			miner.modelHashrate,
			dogeData.reward_block,
			dogeData.difficulty
		);
		const dailyLtcProfit = calcMinerCoinProfit(
			miner.modelHashrate,
			ltcData.reward_block,
			ltcData.difficulty
		);

		const dogeIncome = dailyDogeProfit * dogeData.price * rublePrice * count * time;
		const ltcIncome = dailyLtcProfit * ltcData.price * rublePrice * count * time;
		income = dogeIncome + ltcIncome;
		dailyCoinProfit = {
			doge: dailyDogeProfit,
			ltc: dailyLtcProfit
		};
	} else {
		const { price: coinPrice, reward_block, difficulty } = coinsData[miner.miningCoin];
		dailyCoinProfit = calcMinerCoinProfit(miner.modelHashrate, reward_block, difficulty);
		income =
			dailyCoinProfit *
			coinPrice *
			rublePrice *
			count *
			time;
	}

	const electricityCost =
		(parseFloat(String(miner.powerConsumption)) / 1000) *
		electricityPrice *
		24 *
		count *
		time;

	const profit = income - electricityCost - (income * commissionPercent / 100);

	return {
		income,
		electricityCost,
		profit,
		dailyCoinProfit
	};
};