import { SyntheticEvent } from "react";
import noImageUrl from '@assets/no-image.png';

export const onImgError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
	e.currentTarget.src = noImageUrl.src;
};