import {A, B, catalog, expect, start, test} from './fixtures';
import type {Locator, Page} from '@playwright/test';

const card = (page: Page, name: string) => page.locator('.miner').filter({has: page.getByRole('img', {name, exact: true})});
const cartItem = (page: Page, name: string) => page.locator('.cart-item').filter({has: page.getByRole('img', {name, exact: true})});
const total = (page: Page) => page.locator('.cart__total-value');

async function contacts(page: Page) {
	await page.getByLabel('ФИО').fill('Тестовый Клиент');
	await page.getByLabel('Телефон').fill('9000000000');
}

async function remove(item: Locator, page: Page, confirm = true) {
	await item.locator('.cart-item__delete').click();
	const dialog = page.getByRole('dialog');
	if (confirm) await dialog.getByRole('button', {name: 'Удалить'}).click();
	else await dialog.getByRole('button', {name: 'Закрыть'}).click();
	await expect(dialog).toBeHidden();
}

test('E2E-02: заказ из каталога', async ({page, api, telegram}) => {
	await start(page, telegram, '/');
	await page.getByText('Магазин', {exact: true}).click();
	const item = card(page, A.name);
	await item.getByRole('button', {name: 'Заказать'}).click();
	await item.getByRole('button', {name: '+'}).click();
	await expect(item.getByText('2', {exact: true})).toBeVisible();
	await page.getByRole('button', {name: 'Перейти в корзину'}).click();
	await expect(cartItem(page, A.name).getByRole('spinbutton')).toHaveValue('2');
	await expect(total(page)).toHaveText('200 000 ₽');
	await page.getByRole('button', {name: 'Перейти к оформлению заказа'}).click();
	await expect(page.locator('.order')).toContainText('200 000 ₽');
	await expect(page.locator('.order-item').filter({has: page.getByRole('img', {name: A.name})})).toContainText('Количество: 2');
	await contacts(page);
	api.hold('SubmitOrder');
	await page.getByRole('button', {name: 'Оформить заказ'}).click();
	await expect.poll(() => api.requests.filter(r => r.operation === 'SubmitOrder').length).toBe(1);
	await expect(page.getByRole('button', {name: 'Оформить заказ'})).toBeDisabled();
	api.release('SubmitOrder');
	await expect(page.getByText('Заказ успешно оформлен')).toBeVisible();
	expect(api.orders).toEqual([{name: 'Тестовый Клиент', phone: '+7 (900) 000-00-00', items: [[A.id, 2]]}]);
	await expect(page).toHaveURL('/', {timeout: 10000});
	await page.goto('/cart');
	await expect(page.getByText('Корзина пуста')).toBeVisible();
});

test('E2E-05: изменение количества и удаление корзины', async ({page, api, telegram}) => {
	api.cart = new Map([[A.id, 2], [B.id, 1]]);
	await start(page, telegram, '/cart');
	await expect(total(page)).toHaveText('400 000 ₽');
	const a = cartItem(page, A.name);
	await a.getByRole('button', {name: '+'}).click();
	await expect(total(page)).toHaveText('500 000 ₽');
	await a.getByRole('button', {name: '-'}).click();
	await expect(total(page)).toHaveText('400 000 ₽');
	await remove(cartItem(page, B.name), page, false);
	await expect(total(page)).toHaveText('400 000 ₽');
	await remove(cartItem(page, B.name), page);
	await expect(total(page)).toHaveText('200 000 ₽');
	await remove(a, page);
	await expect(page.getByText('Корзина пуста')).toBeVisible();
	await expect(page.getByRole('button', {name: 'Назад'})).toBeVisible();
});

test('E2E-06: обязательные контакты и маска', async ({page, api, telegram}) => {
	api.cart.set(A.id, 1);
	await start(page, telegram, '/checkout');
	const submit = page.getByRole('button', {name: 'Оформить заказ'});
	await submit.click();
	await expect(page.getByText('Введите ФИО и номер телефона')).toBeVisible();
	expect(api.requests.filter(r => r.operation === 'SubmitOrder')).toHaveLength(0);
	await page.getByLabel('ФИО').fill('Тестовый Клиент');
	await page.getByLabel('Телефон').fill('900');
	await submit.click();
	await expect(page.getByText('Введите номер телефона')).toBeVisible();
	expect(api.requests.filter(r => r.operation === 'SubmitOrder')).toHaveLength(0);
	await page.getByLabel('Телефон').fill('9000000000');
	await submit.click();
	await expect(page.getByText('Заказ успешно оформлен')).toBeVisible();
});

test('E2E-07: отказ отправки и контролируемый повтор', async ({page, api, telegram}) => {
	api.cart.set(A.id, 1);
	api.fail('SubmitOrder');
	await start(page, telegram, '/checkout');
	await contacts(page);
	await page.getByRole('button', {name: 'Оформить заказ'}).click();
	const dialog = page.getByRole('dialog', {name: 'Ошибка отправки заказа'});
	await expect(dialog).toBeVisible();
	await expect(page.getByLabel('ФИО')).toHaveValue('Тестовый Клиент');
	await expect(page.getByLabel('Телефон')).toHaveValue('+7 (900) 000-00-00');
	expect(api.orders).toHaveLength(0);
	await dialog.getByRole('button', {name: 'Закрыть'}).click();
	await page.getByRole('button', {name: 'Оформить заказ'}).click();
	await expect(page.getByText('Заказ успешно оформлен')).toBeVisible();
	expect(api.orders).toHaveLength(1);
});

test('E2E-08: поиск, фильтры, сортировка и сброс', async ({page, api, telegram}) => {
	api.miners = catalog;
	await start(page, telegram, '/catalog');
	await expect(card(page, A.name)).toBeVisible();
	await page.getByPlaceholder('Введите название майнера...').fill('Майнер');
	const selects = page.getByRole('combobox');
	await selects.nth(0).click();
	await page.getByRole('option', {name: 'Beta'}).click();
	await selects.nth(1).click();
	await page.getByRole('option', {name: 'По цене (сначала дешевле)'}).click();
	await expect(card(page, B.name)).toBeVisible();
	await expect(card(page, A.name)).toHaveCount(0);
	await expect(page.locator('.miner .miner__name')).toHaveText(['Beta Майнер B', 'Beta Майнер 03']);
	await expect.poll(() => api.requests.some(r => r.operation === 'Miners' && r.variables.input?.manufacturer === 'Beta' && r.variables.input?.sortColumn === 'price')).toBeTruthy();
	await page.getByPlaceholder('Введите название майнера...').fill('не существует');
	await expect(page.getByText('Не удалось найти товары по вашим параметрам')).toBeVisible();
	await page.getByRole('button', {name: 'Очистить выбор'}).click();
	await expect(page.getByPlaceholder('Введите название майнера...')).toBeEmpty();
	await expect(page.getByText('Все производители')).toBeVisible();
	await expect(page.getByText('По названию (A—Z)')).toBeVisible();
	await expect(card(page, A.name)).toBeVisible();
});

test('E2E-09: ошибка следующей страницы и повтор', async ({page, api, telegram}) => {
	test.setTimeout(45000);
	api.miners = catalog;
	api.fail('Miners', 4, v => (v.input?.skip ?? 0) > 0);
	await start(page, telegram, '/catalog');
	await expect(page.locator('.miner')).toHaveCount(12);
	const firstPage = await page.locator('.miner__name').allTextContents();
	await page.locator('.catalog__grid-sentinel').scrollIntoViewIfNeeded();
	await expect(page.getByText('Не удалось загрузить следующие товары')).toBeVisible({timeout: 20000});
	await expect(page.locator('.miner')).toHaveCount(12);
	await page.getByRole('button', {name: 'Повторить'}).click();
	await expect(page.locator('.miner')).toHaveCount(13);
	const names = await page.locator('.miner__name').allTextContents();
	expect(new Set(names).size).toBe(13);
	expect(names).toEqual(expect.arrayContaining(firstPage));
	await expect(card(page, A.name)).toHaveCount(1);
	await expect(card(page, B.name)).toHaveCount(1);
});

test('E2E-09: восстановление после ошибки первой страницы', async ({page, api, telegram}) => {
	test.setTimeout(45000);
	api.fail('Miners', 4, v => v.input?.take === 12);
	await start(page, telegram, '/catalog');
	await expect(page.getByRole('alert').getByText('Не удалось загрузить данные')).toBeVisible({timeout: 20000});
	await page.getByRole('button', {name: 'Повторить'}).click();
	await expect(card(page, A.name)).toBeVisible();
});

test('E2E-16: возврат, Escape и 404', async ({page, api, telegram}) => {
	api.cart.set(A.id, 1);
	await start(page, telegram, '/catalog');
	await page.getByRole('button', {name: 'Перейти в корзину'}).click();
	await page.getByRole('button', {name: 'Перейти к оформлению заказа'}).click();
	await page.getByRole('button', {name: 'Отмена'}).click();
	await expect(page).toHaveURL('/cart/');
	await cartItem(page, A.name).locator('.cart-item__delete').click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(cartItem(page, A.name)).toBeVisible();
	await page.locator('header a[href="/"]').click();
	await expect(page).toHaveURL('/');
	await page.goto('/not-a-route');
	await expect(page.getByRole('heading', {name: 'Страница не найдена'})).toBeVisible();
	await page.getByRole('link', {name: 'На главную'}).click();
	await expect(page).toHaveURL('/');
});
