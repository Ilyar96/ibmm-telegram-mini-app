/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type MinersInput = {
  /** Точный символ монеты или сочетание монет без учёта регистра; пустая строка отключает фильтр. */
  coin?: string | null | undefined;
  /** Точное название производителя без учёта регистра; пустая строка отключает фильтр. */
  manufacturer?: string | null | undefined;
  /** Поиск по названию, производителю, монете и алгоритму без учёта регистра. */
  search?: string | null | undefined;
  /** Смещение от начала списка, не меньше 0. */
  skip?: number | null | undefined;
  sortColumn?: SortColumn | null | undefined;
  sortDirection?: SortDirection | null | undefined;
  /** Размер страницы: от 1 до 1000. */
  take?: number | null | undefined;
};

export type SortColumn =
  | 'hashrate'
  | 'name'
  | 'price';

export type SortDirection =
  | 'ascending'
  | 'descending';

export type SetCartItemMutationVariables = Exact<{
  minerId: string | number;
  quantity: number;
}>;


export type SetCartItemMutation = { setCartItem: Array<{ quantity: number, miner: { algo: string, coolingType: string, formattedModelHashrate: string, formattedPrice: string, hardwareSource: string, hardwareUpdatedAt: string | null, id: string, link: string, manufacturer: string, miningCoin: string, modelHashrate: number, modelName: string, name: string, powerConsumption: string, price: number, priceCondition: string | null, priceSource: string, priceStale: boolean, priceUnit: string, priceUpdatedAt: string | null, priceUrl: string | null, priceUsd: number | null } }> };

export type SubmitOrderMutationVariables = Exact<{
  name: string;
  phone: string;
}>;


export type SubmitOrderMutation = { submitOrder: { name: string, phone: string } };

export type GetCartQueryVariables = Exact<{ [key: string]: never; }>;


export type GetCartQuery = { cart: Array<{ quantity: number, miner: { algo: string, coolingType: string, formattedModelHashrate: string, formattedPrice: string, hardwareSource: string, hardwareUpdatedAt: string | null, id: string, link: string, manufacturer: string, miningCoin: string, modelHashrate: number, modelName: string, name: string, powerConsumption: string, price: number, priceCondition: string | null, priceSource: string, priceStale: boolean, priceUnit: string, priceUpdatedAt: string | null, priceUrl: string | null, priceUsd: number | null } }> };

export type CoinsQueryVariables = Exact<{ [key: string]: never; }>;


export type CoinsQuery = { coins: { dataUpdatedAt: string, rublePrice: number, stale: boolean, coins: Array<{ algorithm: string, coin: string, difficulty: number, id: string, name: string, network_hashrate: number, price: number, reward: number, reward_block: number, reward_unit: string, type: string, updated: number, volume: number }> } | null };

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: string, firstName: string, lastName: string | null, username: string | null } };

export type MinersQueryVariables = Exact<{
  input: MinersInput;
}>;


export type MinersQuery = { miners: { catalog: string, dataUpdatedAt: string, manufacturers: Array<string>, rublePrice: number, stale: boolean, totalCount: number, miners: Array<{ algo: string, coolingType: string, formattedModelHashrate: string, formattedPrice: string, id: string, link: string, manufacturer: string, miningCoin: string, modelHashrate: number, modelName: string, name: string, powerConsumption: string, price: number, priceUnit: string, profitability: { dailyElectricityCost: number, dailyProfit: number, dailyRevenue: number } }> } | null };
