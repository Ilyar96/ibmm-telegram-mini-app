'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {ROUTER_PATHS} from '@/types/enums';
import MinerSvg from '@assets/miner.svg';
import {useTelegramUser} from '@/hooks/useTelegramUser/useTelegramUser';
import Image from 'next/image';

export const Header = () => {
	const [photoUrl, setPhotoUrl] = useState('');
	const {data: user} = useTelegramUser(true);

	useEffect(() => {
		setPhotoUrl(window.user?.photoUrl ?? '');
	}, []);

	const username = user
		? [user.firstName, user.lastName].filter(Boolean).join(' ')
		: '';

	return (
		<header className="header">
			<Link className="header__logo-wrapper" href={ROUTER_PATHS.HOME}>
				<MinerSvg width={30} height={28} className="header__logo" />
			</Link>
			<div className="header__info">
				<div className="header__company-name">IBMM Технологии</div>
				<div className="header__username">
					<span>Клиент:</span> <span>{username}</span>
				</div>
			</div>
			{photoUrl && (
				<Image
					className="header__user-avatar"
					src={photoUrl}
					alt="Profile Image"
					width={40}
					height={40}
				/>
			)}
		</header>
	);
};
