import {expect, start, test} from './fixtures';

test('E2E-01: gate ожидает Me и передаёт тестовые initData', async ({page, api, telegram}) => {
	api.hold('Me');
	await start(page, telegram, '/');
	await expect(page.getByText('Проверяем профиль Telegram...')).toBeVisible();
	api.release('Me');
	await expect(page.getByText('Тестовый Клиент')).toBeVisible();
	await expect(page.getByText('Магазин', {exact: true})).toBeVisible();
	await expect(page.getByText('Калькулятор', {exact: true})).toBeVisible();
	expect(api.requests.find(r => r.operation === 'Me')?.authorization).toBe('tma test-init-data');
});

test('E2E-01: без Telegram закрыты корзина и оформление', async ({page, api, telegram}) => {
	await telegram('');
	for (const path of ['/cart', '/checkout']) {
		await page.goto(path);
		await expect(page.getByRole('heading', {name: 'Не удалось войти'})).toBeVisible();
		await expect(page.getByText('Откройте мини-приложение через Telegram и попробуйте снова.')).toBeVisible();
		await expect(page.getByRole('button', {name: 'Оформить заказ'})).toHaveCount(0);
		await expect(page.getByRole('heading', {name: 'Корзина', exact: true})).toHaveCount(0);
		await expect(page.getByText('Контактные данные')).toHaveCount(0);
	}
	expect(api.requests.filter(r => r.operation === 'Me')).toHaveLength(0);
});

test('E2E-01: повтор после ошибки Me', async ({page, api, telegram}) => {
	test.setTimeout(45000);
	api.fail('Me');
	await start(page, telegram, '/');
	await expect(page.getByRole('heading', {name: 'Не удалось войти'})).toBeVisible({timeout: 20000});
	await page.getByRole('button', {name: 'Повторить проверку'}).click();
	await expect(page.getByText('Тестовый Клиент')).toBeVisible();
});

test('E2E-12: загрузка и пустые состояния', async ({page, api, telegram}) => {
	api.miners = [];
	api.hold('Miners');
	await start(page, telegram, '/catalog');
	await expect(page.locator('.catalog__grid[aria-busy="true"]')).toBeVisible();
	api.release('Miners');
	await expect(page.getByText('Не удалось найти товары по вашим параметрам')).toBeVisible();
	await page.goto('/calc');
	await expect(page.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
	await page.getByRole('button', {name: 'Добавить устройства'}).click();
	await expect(page.getByText('Устройства не найдены')).toBeVisible();
	await page.goto('/cart');
	await expect(page.getByText('Корзина пуста')).toBeVisible();
	await expect(page.getByRole('button', {name: 'Назад'})).toBeVisible();
	await page.goto('/checkout');
	await expect(page).toHaveURL('/');
	await page.goto('/calc-result');
	await expect(page.locator('.result-card__card')).toContainText('0 ₽');
	await expect(page.getByRole('button', {name: 'Добавить в корзину'})).toBeDisabled();
});
