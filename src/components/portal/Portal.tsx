'use client';

import {FC, useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {PORTAL_ERROR_MSG} from '@/const';
import {PortalProps} from './Portal.props';

export const Portal: FC<PortalProps> = props => {
	const {id, children} = props;
	const [container, setContainer] = useState<HTMLElement>();

	useEffect(() => {
		if (id) {
			const portalContainer = document.getElementById(id);

			if (!portalContainer) {
				throw new Error(PORTAL_ERROR_MSG);
			}

			setContainer(portalContainer);
		}
	}, [id]);

	return container ? createPortal(children, container) : null;
};
