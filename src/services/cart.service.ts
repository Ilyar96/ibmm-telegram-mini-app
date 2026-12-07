import {graphqlClient} from '@/api/graphql/client';
import {CART_MUTATION} from '@/api/graphql/mutations/cart';
import {CART_QUERY} from '@/api/graphql/queries/cart';
import {GetCartQuery, SetCartItemMutation} from '@/types/generated/graphql';
import {Miner} from '@/types/miner';

export class CartQuantityLimitError extends Error {
	constructor() {
		super('В корзине не может быть больше 10000 устройств одной модели');
	}
}

export type CartTarget = {minerId: string; quantity: number};

export const cartService = {
	getCartData() {
		return graphqlClient.request<GetCartQuery>(CART_QUERY);
	},
	addCartItem(minerId: Miner['id'], quantity: number) {
		return graphqlClient.request<SetCartItemMutation>(CART_MUTATION, {
			minerId,
			quantity,
		});
	},
	async getCalculatorTargets(items: CartTarget[]): Promise<CartTarget[]> {
		const {cart} = await this.getCartData();
		return items.map(({minerId, quantity}) => {
			const total = quantity + (cart.find(item => item.miner.id === minerId)?.quantity ?? 0);
			if (total > 10000) throw new CartQuantityLimitError();
			return {minerId, quantity: total};
		});
	},
	async setCalculatorTargets(targets: CartTarget[]) {
		for (const {minerId, quantity} of targets) {
			await this.addCartItem(minerId, quantity);
		}
	},
};
