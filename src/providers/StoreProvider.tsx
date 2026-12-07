'use client';

import {useState} from 'react';
import {Provider} from 'react-redux';
import {initialServerState, makeStore} from '@/store/store';

interface Props {
	children: React.ReactNode;
}

export function StoreProvider({children}: Props) {
	const [store] = useState(makeStore);

	return (
		<Provider store={store} serverState={initialServerState}>
			{children}
		</Provider>
	);
}
