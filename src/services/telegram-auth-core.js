// @ts-check

/**
 * @typedef {object} TelegramUser
 * @property {string} id
 * @property {string} firstName
 * @property {string | null} lastName
 * @property {string | null} username
 */

/**
 * @param {string | undefined} initData
 * @returns {string | undefined}
 */
export const getTelegramAuthorizationHeader = initData => {
	const value = initData?.trim();
	return value ? `tma ${value}` : undefined;
};

/**
 * @param {string | undefined} nodeEnv
 * @param {string | undefined} mockFlag
 */
export const isMockTelegramAuthEnabled = (nodeEnv, mockFlag) =>
	nodeEnv === 'development' && mockFlag === 'true';

/**
 * @param {unknown} value
 * @returns {value is TelegramUser}
 */
const isTelegramUser = value => {
	if (!value || typeof value !== 'object') {
		return false;
	}

	const user = /** @type {Record<string, unknown>} */ (value);
	return (
		typeof user.id === 'string' &&
		user.id.trim().length > 0 &&
		typeof user.firstName === 'string' &&
		(user.lastName === null || typeof user.lastName === 'string') &&
		(user.username === null || typeof user.username === 'string')
	);
};

/**
 * @param {object} options
 * @param {string | undefined} options.initData
 * @param {boolean} options.mockEnabled
 * @param {TelegramUser} options.mockUser
 * @param {() => Promise<unknown>} options.requestUser
 * @returns {Promise<TelegramUser>}
 */
export const authenticateTelegramUser = async ({
	initData,
	mockEnabled,
	mockUser,
	requestUser,
}) => {
	if (mockEnabled) {
		return mockUser;
	}

	if (!getTelegramAuthorizationHeader(initData)) {
		throw new Error('Telegram initData is unavailable');
	}

	const user = await requestUser();
	if (!isTelegramUser(user)) {
		throw new Error('Telegram authentication returned an invalid user');
	}

	return user;
};
