import {A, B, expect, start, test} from './fixtures';
import type {Page} from '@playwright/test';

const item = (page: Page, name: string) => page.locator('.calc-item').filter({has: page.getByRole('img', {name, exact: true})});
const cartItem = (page: Page, name: string) => page.locator('.cart-item').filter({has: page.getByRole('img', {name, exact: true})});

async function selectMiner(page: Page, name: string) {
	const button = page.getByRole('dialog').getByRole('button', {name: new RegExp(name)});
	await button.click();
	await expect(button).toHaveAttribute('aria-pressed', 'true');
}

test('E2E-03: выбор устройств, параметры и периоды расчёта', async ({page, api, telegram}) => {
	await start(page, telegram, '/calc');
	await expect(page.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
	await page.getByRole('button', {name: 'Добавить устройства'}).click();
	await selectMiner(page, A.name);
	await selectMiner(page, B.name);
	await page.getByRole('dialog').getByRole('button', {name: 'Далее'}).click();
	await item(page, A.name).getByRole('spinbutton').fill('2');
	await item(page, A.name).getByRole('spinbutton').press('Tab');
	await expect.poll(() => api.selection.get(A.id)).toBe(2);
	await page.locator('.calc-filters__item').filter({hasText: 'Цена на эл.энергию'}).getByRole('spinbutton').fill('6');
	await page.locator('.calc-filters__item').filter({hasText: 'Комиссия пула'}).getByRole('spinbutton').fill('2');
	await page.getByRole('button', {name: 'Рассчитать'}).click();
	await expect(page.locator('.result-card__card')).toContainText('1 500 ₽');
	await expect(page.locator('.result-card__card')).toContainText('300 ₽');
	await expect(page.locator('.result-card__card')).toContainText('1 200 ₽');
	await expect(item(page, A.name)).toContainText('2 шт');
	await expect(item(page, B.name)).toContainText('1 шт');
	await expect(item(page, A.name)).toContainText('800 ₽');
	await expect(item(page, B.name)).toContainText('400 ₽');
	for (const [label, income, cost, profit, days] of [
		['Неделя', '10 500 ₽', '2 100 ₽', '8 400 ₽', 7],
		['Месяц', '45 000 ₽', '9 000 ₽', '36 000 ₽', 30],
	] as const) {
		await page.getByRole('button', {name: label}).click();
		await expect(page.locator('.result-card__card')).toContainText(income);
		await expect(page.locator('.result-card__card')).toContainText(cost);
		await expect(page.locator('.result-card__card')).toContainText(profit);
		await expect(page.locator('.calc-result__income-unit')).toHaveText(`₽/${days === 7 ? 'неделя' : 'месяц'}`);
		await expect.poll(() => api.requests.filter(r => r.operation === 'Calculate' && r.variables.input?.days === days).length).toBe(2);
	}
	for (const days of [1, 7, 30]) {
		const inputs = api.requests.filter(r => r.operation === 'Calculate' && r.variables.input?.days === days).map(r => r.variables.input);
		expect(inputs).toEqual(expect.arrayContaining([
			expect.objectContaining({minerId: A.id, count: 2, days, electricityPrice: 6, commissionPercent: 2}),
			expect.objectContaining({minerId: B.id, count: 1, days, electricityPrice: 6, commissionPercent: 2}),
		]));
	}
});

test('E2E-04: перенос суммируется с существующей корзиной', async ({page, api, telegram}) => {
	api.cart = new Map([[A.id, 3]]);
	api.selection = new Map([[A.id, 2], [B.id, 1]]);
	await start(page, telegram, '/calc-result');
	await page.getByRole('button', {name: 'Добавить в корзину'}).click();
	await expect(page).toHaveURL('/cart/');
	await expect(cartItem(page, A.name).getByRole('spinbutton')).toHaveValue('5');
	await expect(cartItem(page, B.name).getByRole('spinbutton')).toHaveValue('1');
	await expect(page.locator('.cart__total-value')).toHaveText('700 000 ₽');
	await page.reload();
	await expect(cartItem(page, A.name).getByRole('spinbutton')).toHaveValue('5');
	await expect(cartItem(page, B.name).getByRole('spinbutton')).toHaveValue('1');
});

test('E2E-10: поиск, сохранение выбора, удаление и очистка', async ({page, api, telegram}) => {
	await start(page, telegram, '/calc');
	await page.getByRole('button', {name: 'Добавить устройства'}).click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('textbox').fill(A.name);
	await selectMiner(page, A.name);
	await dialog.getByRole('textbox').clear();
	await selectMiner(page, B.name);
	await dialog.getByRole('button', {name: 'Далее'}).click();
	await item(page, A.name).getByRole('spinbutton').fill('3');
	await item(page, A.name).getByRole('spinbutton').press('Tab');
	await expect.poll(() => api.selection.get(A.id)).toBe(3);
	await page.reload();
	await expect(item(page, A.name).getByRole('spinbutton')).toHaveValue('3');
	await expect(item(page, B.name).getByRole('spinbutton')).toHaveValue('1');
	await item(page, A.name).locator('.calc-item__delete').click();
	await page.getByRole('dialog').getByRole('button', {name: 'Закрыть'}).click();
	await expect(item(page, A.name)).toBeVisible();
	await item(page, A.name).locator('.calc-item__delete').click();
	await page.getByRole('dialog').getByRole('button', {name: 'Удалить'}).click();
	await expect(item(page, A.name)).toHaveCount(0);
	await page.getByRole('button', {name: 'Добавить устройства'}).click();
	await page.getByRole('dialog').getByRole('button', {name: 'Очистить'}).click();
	await expect.poll(() => api.selection.size).toBe(0);
	await page.getByRole('dialog').getByRole('button', {name: 'Далее'}).click();
	await expect(item(page, B.name)).toHaveCount(0);
	await expect(page.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
});

test('E2E-11: ошибка изменения выбора', async ({page, api, telegram}) => {
	api.fail('SetCalculatorMiner');
	await start(page, telegram, '/calc');
	await page.getByRole('button', {name: 'Добавить устройства'}).click();
	const button = page.getByRole('dialog').getByRole('button', {name: new RegExp(A.name)});
	await button.click();
	await expect(page.getByText('Не удалось обновить выбор устройств калькулятора')).toBeVisible();
	await expect(button).toHaveAttribute('aria-pressed', 'false');
	expect(api.selection.size).toBe(0);
});

test('E2E-11: ошибка расчёта и восстановление', async ({page, api, telegram}) => {
	test.setTimeout(45000);
	api.selection.set(A.id, 1);
	api.fail('Calculate', 4);
	await start(page, telegram, '/calc-result');
	await expect(page.getByText('Произошла ошибка, попробуйте перезагрузить страницу')).toBeVisible({timeout: 20000});
	await expect(page.getByRole('button', {name: 'Добавить в корзину'})).toHaveCount(0);
	await page.reload();
	await expect(page.getByRole('button', {name: 'Добавить в корзину'})).toBeEnabled();
	await expect(page.locator('.result-card__card')).toContainText('800 ₽');
});

test('E2E-11: ошибка чтения выбора блокирует расчёт', async ({page, api, telegram}) => {
	test.setTimeout(45000);
	api.fail('CalculatorMiners', 4);
	await start(page, telegram, '/calc');
	await expect(page.getByText('Произошла ошибка, попробуйте перезагрузить страницу')).toBeVisible({timeout: 20000});
	await expect(page.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
});

test('E2E-13: превышение лимита не изменяет корзину', async ({page, api, telegram}) => {
	api.cart.set(A.id, 9999);
	api.selection = new Map([[A.id, 2], [B.id, 1]]);
	await start(page, telegram, '/calc-result');
	await page.getByRole('button', {name: 'Добавить в корзину'}).click();
	await expect(page.getByText('В корзине не может быть больше 10000 устройств одной модели')).toBeVisible();
	await expect(page).toHaveURL('/calc-result/');
	expect(api.requests.filter(r => r.operation === 'SetCartItem')).toHaveLength(0);
	await page.goto('/cart');
	await expect(cartItem(page, A.name).getByRole('spinbutton')).toHaveValue('9999');
	await expect(cartItem(page, B.name)).toHaveCount(0);
});

test('E2E-14: предупреждения об устаревших данных', async ({page, api, telegram}) => {
	api.staleCoins = true;
	api.staleCalculation = true;
	api.selection.set(A.id, 1);
	await start(page, telegram, '/calc');
	await expect(page.getByText('100 ₽ за USD (сохранённые данные)')).toBeVisible();
	await page.getByRole('button', {name: 'Рассчитать'}).click();
	await expect(page.getByText('Расчёт выполнен по сохранённым рыночным данным.')).toBeVisible();
	api.staleCoins = false;
	api.staleCalculation = false;
	await page.goto('/calc');
	await expect(page.getByText('100 ₽ за USD', {exact: true})).toBeVisible();
	await page.getByRole('button', {name: 'Рассчитать'}).click();
	await expect(page.locator('.result-card__card')).toBeVisible();
	await expect(page.getByText('Расчёт выполнен по сохранённым рыночным данным.')).toHaveCount(0);
});

test('E2E-15: повтор после частичного переноса не удваивает количество', async ({page, api, telegram}) => {
	api.cart.set(A.id, 1);
	api.selection = new Map([[A.id, 2], [B.id, 1]]);
	api.fail('SetCartItem', 1, v => v.minerId === B.id);
	await start(page, telegram, '/calc-result');
	await page.getByRole('button', {name: 'Добавить в корзину'}).click();
	await expect(page.getByText('Не удалось добавить устройства в корзину. Повторите попытку.')).toBeVisible();
	await expect(page).toHaveURL('/calc-result/');
	await page.getByRole('button', {name: 'Добавить в корзину'}).click();
	await expect(page).toHaveURL('/cart/');
	await expect(cartItem(page, A.name).getByRole('spinbutton')).toHaveValue('3');
	await expect(cartItem(page, B.name).getByRole('spinbutton')).toHaveValue('1');
});
