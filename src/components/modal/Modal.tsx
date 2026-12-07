'use client';

import {
	FC,
	MouseEventHandler,
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
} from 'react';
import {Portal} from '@/components';
import {createContainer} from '@/utils/createContainer';
import classNames from 'classnames';

const MODAL_CONTAINER_ID = 'modal-container-id';
const openModals: HTMLElement[] = [];
const FOCUSABLE_SELECTOR = [
	'a[href]',
	'area[href]',
	'button',
	'input:not([type="hidden"])',
	'select',
	'textarea',
	'iframe',
	'summary',
	'[contenteditable="true"]',
	'[tabindex]',
].join(',');

const getFocusableElements = (modal: HTMLElement) =>
	Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
		.filter(
			element =>
				element.tabIndex >= 0 &&
				!element.matches(':disabled') &&
				!element.closest('[inert]') &&
				element.getClientRects().length > 0 &&
				getComputedStyle(element).visibility === 'visible',
		)
		.sort((a, b) => {
			const aIndex = a.tabIndex || Infinity;
			const bIndex = b.tabIndex || Infinity;
			return aIndex - bIndex;
		});

type ModalProps = {
	onClose?: () => void;
	children: React.ReactNode;
	title: string;
	className?: string;
	fullHeight?: boolean;
};

export const Modal: FC<ModalProps> = ({
	onClose,
	children,
	title,
	fullHeight,
	className,
}) => {
	const [isMounted, setMounted] = useState(false);
	const [content, setContent] = useState<HTMLDivElement | null>(null);
	const rootRef = useRef<HTMLDivElement>(null);
	const titleId = useId();
	const modalClassName = classNames('modal', className, {
		'modal--full-height': fullHeight,
	});

	useEffect(() => {
		createContainer({id: MODAL_CONTAINER_ID});
		setMounted(true);
	}, []);

	useEffect(() => {
		if (!content) return;

		const previousFocus = document.activeElement;
		openModals.push(content);
		document.body.classList.add('modal-open');
		const isTopModal = () => openModals[openModals.length - 1] === content;
		const focusFirst = () => {
			(getFocusableElements(content)[0] ?? content).focus();
		};

		focusFirst();

		const handleFocus = (event: FocusEvent) => {
			if (
				isTopModal() &&
				event.target instanceof Node &&
				!content.contains(event.target)
			) {
				focusFirst();
			}
		};
		const handleTab = (event: KeyboardEvent) => {
			if (!isTopModal() || event.key !== 'Tab') return;

			const focusable = getFocusableElements(content);
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const active = document.activeElement;
			const isFocusable =
				active instanceof HTMLElement && focusable.includes(active);

			if (!first || !last) {
				event.preventDefault();
				content.focus();
			} else if (event.shiftKey && (active === first || !isFocusable)) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && (active === last || !isFocusable)) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener('focusin', handleFocus);
		document.addEventListener('keydown', handleTab);

		return () => {
			document.removeEventListener('focusin', handleFocus);
			document.removeEventListener('keydown', handleTab);
			const wasTopModal = isTopModal();
			openModals.splice(openModals.indexOf(content), 1);
			if (openModals.length === 0) {
				document.body.classList.remove('modal-open');
			}
			if (
				wasTopModal &&
				previousFocus instanceof HTMLElement &&
				previousFocus.isConnected
			) {
				previousFocus.focus();
			}
		};
	}, [content]);

	useEffect(() => {
		const handleWrapperClick = (event: MouseEvent) => {
			const {target} = event;

			if (target instanceof Node && rootRef.current === target) {
				onClose?.();
			}
		};
		const handleEscapePress = (event: KeyboardEvent) => {
			if (
				event.key === 'Escape' &&
				openModals[openModals.length - 1] === content
			) {
				onClose?.();
			}
		};

		window.addEventListener('click', handleWrapperClick);
		window.addEventListener('keydown', handleEscapePress);

		return () => {
			window.removeEventListener('click', handleWrapperClick);
			window.removeEventListener('keydown', handleEscapePress);
		};
	}, [content, onClose]);

	const handleClose: MouseEventHandler<HTMLButtonElement> = useCallback(() => {
		onClose?.();
	}, [onClose]);

	return isMounted ? (
		<Portal id={MODAL_CONTAINER_ID}>
			<div data-testid="modal" className={modalClassName} ref={rootRef}>
				<div
					className={`modal__content${fullHeight ? ' modal__content--full-height' : ''}`}
					ref={setContent}
					role="dialog"
					aria-modal="true"
					aria-labelledby={titleId}
					tabIndex={-1}
				>
					<button
						data-testid="modal-close-button"
						type="button"
						className="modal__close"
						aria-label="Закрыть"
						onClick={handleClose}
					>
						x
					</button>
					<p className="modal__title" id={titleId}>
						{title}
					</p>
					{children}
				</div>
			</div>
		</Portal>
	) : null;
};

export default Modal;
