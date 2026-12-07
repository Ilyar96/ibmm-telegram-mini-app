'use client';

import {FC, useCallback, useEffect, useMemo} from 'react';
import {useRouter} from 'next/navigation';
import cn from 'classnames';
import {useDebounce} from 'use-debounce';
import {CatalogFilters, MinerCard} from '@/components';
import {Button} from '@/components/ui';
import {useAppSelector} from '@/hooks/redux';
import {MINERS_PER_PAGE} from '@/const';
import {ROUTER_PATHS} from '@/types/enums';
import {useInView} from 'react-intersection-observer';
import {CatalogProps} from './Catalog.props';
import {useMiners} from '@/hooks/useMiners/useMiners';
import {
	getFilterSearch,
	getFilterManufacturer,
	getFilterSortColumn,
	getFilterSortDirection,
} from '@/store/catalogFilters/selectors';
import {MinerCardSkeleton} from '../miner-card/MinerCardSkeleton';
import {useCart} from '@/hooks/useCart/useCart';

const MinerCardSkeletons = () =>
	Array.from({length: MINERS_PER_PAGE}, (_, index) => (
		<MinerCardSkeleton key={index} />
	));

export const Catalog: FC<CatalogProps> = ({isCalc}) => {
	const router = useRouter();
	const search = useAppSelector(getFilterSearch);
	const manufacturer = useAppSelector(getFilterManufacturer);
	const sortColumn = useAppSelector(getFilterSortColumn);
	const sortDirection = useAppSelector(getFilterSortDirection);
	const filters = useMemo(
		() => ({search, manufacturer, sortColumn, sortDirection}),
		[search, manufacturer, sortColumn, sortDirection],
	);
	const [debouncedFilters] = useDebounce(filters, 300);
	const {
		data,
		isLoading,
		isFetching,
		isError,
		isSuccess,
		hasNextPage,
		fetchNextPage,
		refetch,
		isFetchingNextPage,
		isFetchNextPageError,
	} = useMiners(debouncedFilters, true);
	const {cartQuery, totalCount: cartTotalCount} = useCart();
	const minerQuantitiesInCart = useMemo(
		() =>
			new Map<string, number>(
				cartQuery.data?.cart.map(({miner, quantity}) => [miner.id, quantity]) ??
					[],
			),
		[cartQuery.data?.cart],
	);

	const miners = useMemo(
		() => data?.pages.flatMap(page => page.miners?.miners ?? []) ?? [],
		[data],
	);

	const {ref, inView} = useInView({
		threshold: 0,
		rootMargin: '100px',
	});

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
			fetchNextPage();
		}
	}, [
		inView,
		hasNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
		fetchNextPage,
	]);

	const onClickFooterBtn = useCallback(() => {
		if (isCalc) {
			router.back();
			return;
		}
		router.push(ROUTER_PATHS.CART);
	}, [isCalc, router]);

	return (
		<>
			<div className={cn('catalog')}>
				<CatalogFilters className="catalog__filters" />

				{isError && miners.length === 0 && (
					<div className="catalog__info catalog__info--error" role="alert">
						<div>Не удалось загрузить данные</div>
						<Button disabled={isFetching} onClick={() => void refetch()}>
							{isFetching ? 'Повторяем...' : 'Повторить'}
						</Button>
					</div>
				)}

				{isSuccess && miners.length === 0 && (
					<div className="catalog__info catalog__info--empty">
						Не удалось найти товары по вашим параметрам
					</div>
				)}

				{(isLoading || miners.length > 0) && (
					<>
						<div
							className="catalog__grid"
							aria-busy={isLoading || isFetchingNextPage}
						>
							{miners.map(miner => (
								<MinerCard
									miner={miner}
									key={miner.id}
									quantity={minerQuantitiesInCart.get(miner.id) ?? 0}
								/>
							))}
							{(isLoading || isFetchingNextPage) && <MinerCardSkeletons />}
						</div>
						{isError && miners.length > 0 && (
							<div className="catalog__page-error" role="alert">
								<div>
									{isFetchNextPageError
										? 'Не удалось загрузить следующие товары'
										: 'Не удалось обновить каталог'}
								</div>
								<Button
									disabled={isFetching}
									onClick={() =>
										void (isFetchNextPageError ? fetchNextPage() : refetch())
									}
								>
									{isFetching ? 'Повторяем...' : 'Повторить'}
								</Button>
							</div>
						)}
						{hasNextPage && (
							<div className="catalog__grid-sentinel" ref={ref} />
						)}
					</>
				)}
			</div>
			<div className="footer-btns">
				<Button
					className="footer-btns__btn"
					size="lg"
					fullWidth
					onClick={onClickFooterBtn}
					disabled={cartTotalCount === 0 && !isCalc}
				>
					{isCalc ? 'Далее' : 'Перейти в корзину'}
				</Button>
			</div>
		</>
	);
};
