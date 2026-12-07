import {test as base, expect, type Page, type Route} from '@playwright/test';
import type {Miner} from '../src/types/miner';
import type {
	CalculateQuery,
	CalculationInput,
	CalculatorMinersQuery,
	ClearCalculatorMinersMutation,
	CoinsQuery,
	GetCartQuery,
	MeQuery,
	MinersInput,
	MinersQuery,
	SetCalculatorMinerMutation,
	SetCalculatorMinerMutationVariables,
	SetCartItemMutation,
	SetCartItemMutationVariables,
	SubmitOrderMutation,
	SubmitOrderMutationVariables,
} from '../src/types/generated/graphql';

type FixtureMiner = Miner & GetCartQuery['cart'][number]['miner'];

function miner(id: string, name: string, manufacturer: string, price: number): FixtureMiner {
	return {
		id, name, manufacturer, modelName: 'Antminer S19 Pro', price,
		formattedPrice: String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
		priceUnit: '₽', link: '', powerConsumption: '3000 W', coolingType: 'Air',
		miningCoin: 'BTC', modelHashrate: 100, formattedModelHashrate: '100 TH/s',
		algo: 'SHA-256',
		hardwareSource: 'test', hardwareUpdatedAt: null, priceCondition: null,
		priceSource: 'test', priceStale: false, priceUpdatedAt: null, priceUrl: null, priceUsd: null,
		profitability: {dailyElectricityCost: 200, dailyProfit: 800, dailyRevenue: 1000},
	};
}

export const A = miner('test-a', 'Майнер A', 'Alpha', 100000);
export const B = {...miner('test-b', 'Майнер B', 'Beta', 200000), modelName: 'Antminer L7'};
export const catalog = [
	A, B,
	...Array.from({length: 11}, (_, i) =>
		miner(`test-${i + 3}`, `Майнер ${String(i + 3).padStart(2, '0')}`, i === 0 ? 'Beta' : 'Alpha', 300000 + i * 1000)),
];

type Variables = Partial<SetCartItemMutationVariables & SetCalculatorMinerMutationVariables & SubmitOrderMutationVariables> & {
	input?: MinersInput & Partial<CalculationInput>;
};
type RequestRecord = {operation: string; variables: Variables; authorization?: string};
type Failure = {operation: string; remaining: number; matches?: (variables: Variables) => boolean};

export class GraphQLMock {
	miners = [A, B];
	cart = new Map<string, number>();
	selection = new Map<string, number>();
	requests: RequestRecord[] = [];
	orders: (SubmitOrderMutationVariables & {items: [string, number][]})[] = [];
	failures: Failure[] = [];
	staleCoins = false;
	staleCalculation = false;
	private holds = new Map<string, Promise<void>>();
	private releases = new Map<string, () => void>();

	fail(operation: string, count = 1, matches?: Failure['matches']) {
		this.failures.push({operation, remaining: count, matches});
	}

	hold(operation: string) {
		this.holds.set(operation, new Promise(resolve => this.releases.set(operation, resolve)));
	}

	release(operation: string) {
		this.releases.get(operation)?.();
		this.holds.delete(operation);
		this.releases.delete(operation);
	}

	private items(map: Map<string, number>) {
		return Array.from(map, ([id, quantity]) => {
			const item = this.miners.find(candidate => candidate.id === id);
			if (!item) throw new Error(`Unknown miner: ${id}`);
			return {miner: item, quantity};
		});
	}

	async handle(route: Route) {
		const body = route.request().postDataJSON() as {query: string; operationName?: string; variables?: Variables};
		const operation = body.operationName ?? body.query.match(/\b(?:query|mutation)\s+(\w+)/)?.[1];
		if (!operation) throw new Error('GraphQL operation name is missing');
		const variables = body.variables ?? {};
		this.requests.push({operation, variables, authorization: route.request().headers().authorization});
		const hold = this.holds.get(operation);
		if (hold) await hold;
		const failure = this.failures.find(item => item.operation === operation && item.remaining > 0 && (!item.matches || item.matches(variables)));
		if (failure) {
			failure.remaining--;
			await route.fulfill({json: {errors: [{message: `Controlled ${operation} failure`}]}});
			return;
		}
		let data: MeQuery | MinersQuery | CoinsQuery | GetCartQuery | CalculatorMinersQuery
			| SetCartItemMutation | SetCalculatorMinerMutation | ClearCalculatorMinersMutation
			| CalculateQuery | SubmitOrderMutation;
		switch (operation) {
			case 'Me':
				data = {me: {id: 'test-user', firstName: 'Тестовый', lastName: 'Клиент', username: null}};
				break;
			case 'Miners': {
				const input = variables.input ?? {};
				let filtered = this.miners.filter(item =>
					(!input.search || item.name.toLowerCase().includes(input.search.toLowerCase())) &&
					(!input.manufacturer || item.manufacturer === input.manufacturer));
				filtered = [...filtered].sort((a, b) => {
					const order = input.sortColumn === 'price' ? a.price - b.price : a.name.localeCompare(b.name);
					return input.sortDirection === 'descending' ? -order : order;
				});
				data = {miners: {
					miners: filtered.slice(input.skip ?? 0, (input.skip ?? 0) + (input.take ?? filtered.length)),
					totalCount: filtered.length, manufacturers: [...new Set(this.miners.map(item => item.manufacturer))],
					catalog: '', rublePrice: 100, stale: false, dataUpdatedAt: '2026-01-01T00:00:00Z',
				}};
				break;
			}
			case 'Coins':
				data = {coins: {coins: [], rublePrice: 100, stale: this.staleCoins, dataUpdatedAt: '2026-01-01T00:00:00Z'}};
				break;
			case 'GetCart':
				data = {cart: this.items(this.cart)};
				break;
			case 'CalculatorMiners':
				data = {calculatorMiners: this.items(this.selection)};
				break;
			case 'SetCartItem':
			case 'SetCalculatorMiner': {
				if (!variables.minerId || variables.quantity === undefined) throw new Error(`Invalid ${operation} variables`);
				const map = operation === 'SetCartItem' ? this.cart : this.selection;
				const minerId = String(variables.minerId);
				if (variables.quantity === 0) map.delete(minerId);
				else map.set(minerId, variables.quantity);
				data = operation === 'SetCartItem'
					? {setCartItem: this.items(map)}
					: {setCalculatorMiner: this.items(map)};
				break;
			}
			case 'ClearCalculatorMiners':
				this.selection.clear();
				data = {clearCalculatorMiners: []};
				break;
			case 'Calculate': {
				const input = variables.input;
				if (!input?.minerId || !input.days || !input.count) throw new Error('Invalid Calculate input');
				const income = (input.minerId === A.id ? 1000 : 500) * input.days;
				const electricityCost = (input.minerId === A.id ? 200 : 100) * input.days;
				data = {calculate: {
					minerId: String(input.minerId), count: input.count, days: input.days, income, electricityCost,
					profit: income - electricityCost, rublePrice: 100, stale: this.staleCalculation,
					dataUpdatedAt: '2026-01-01T00:00:00Z', dailyCoinProfit: {single: 0.001, doge: null, ltc: null},
				}};
				break;
			}
			case 'SubmitOrder':
				if (!variables.name || !variables.phone) throw new Error('Invalid order');
				this.orders.push({name: variables.name, phone: variables.phone, items: [...this.cart]});
				this.cart.clear();
				data = {submitOrder: {name: variables.name, phone: variables.phone}};
				break;
			default:
				throw new Error(`Unexpected GraphQL operation: ${operation}`);
		}
		await route.fulfill({json: {data}});
	}
}

export const test = base.extend<{api: GraphQLMock; telegram: (initData?: string) => Promise<void>}>({
	api: async ({page}, provide) => {
		const api = new GraphQLMock();
		await page.route('http://127.0.0.1:3101/graphql', route => api.handle(route));
		await page.route('https://telegram.org/js/telegram-web-app.js', route => route.fulfill({body: '', contentType: 'text/javascript'}));
		await provide(api);
	},
	telegram: async ({page}, provide) => {
		await provide(async (initData = 'test-init-data') => {
			await page.addInitScript(value => {
				Object.defineProperty(window, 'Telegram', {value: {WebApp: {initData: value}}, configurable: true});
			}, initData);
		});
	},
});

export {expect};

export async function start(page: Page, telegram: (initData?: string) => Promise<void>, path: string) {
	await telegram();
	await page.goto(path);
}
