'use client';

import {FC} from 'react';

export const MinerCardSkeleton: FC = () => {
	return (
		<div className="miner miner--skeleton" aria-hidden="true">
			<div className="miner__head miner__skeleton-block" />
			<div className="miner__skeleton-price miner__skeleton-block" />
			<div className="miner__skeleton-name miner__skeleton-block" />
			<div className="miner__skeleton-specs">
				{Array.from({length: 4}, (_, specIndex) => (
					<div className="miner__skeleton-spec" key={specIndex}>
						<span className="miner__skeleton-block" />
						<span className="miner__skeleton-block" />
					</div>
				))}
			</div>
			<div className="miner__skeleton-button miner__skeleton-block" />
		</div>
	);
};
