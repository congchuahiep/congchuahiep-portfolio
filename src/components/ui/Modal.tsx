import {
	animate,
	motion,
	type Transition,
	useMotionValue,
	useTransform,
} from "motion/react";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { tv } from "tailwind-variants";
import { unliftRect, useModalLift } from "@/hooks/useModalLift";
import { useScrollLock } from "@/hooks/useScrollLock";
import { track } from "@/utils/animationSpeed";

const SPRING: Transition = {
	type: "spring",
	visualDuration: 0.4,
	bounce: 0.15,
};

const FADE: Transition = { duration: 0.18, ease: "easeOut" };

const PANEL_BLUR = 28;
const PANEL_PERSPECTIVE = 600;
const PANEL_TILT_MAX = 60;
const PANEL_ORIGIN_GROW = -13;

const panel = tv({
	base: "pointer-events-auto mx-auto bg-white p-6 rounded-xl shadow-xl dark:bg-neutral-900",
});

type Flip = { x: number; y: number; sx: number; sy: number };
type RectLike = { left: number; top: number; width: number; height: number };

/**
 * Transform để biến `target` khớp `origin`. Gốc transform là TÂM (center) nên
 * dịch chuyển theo tâm, còn scale quanh tâm.
 */
function flipTo(target: RectLike, origin: RectLike): Flip {
	return {
		x: origin.left + origin.width / 2 - (target.left + target.width / 2),
		y: origin.top + origin.height / 2 - (target.top + target.height / 2),
		sx: origin.width / target.width,
		sy: origin.height / target.height,
	};
}

/** Phóng to `rect` thêm `grow` px về mỗi phía. */
function inflate(rect: RectLike, grow: number): RectLike {
	return {
		left: rect.left - grow,
		top: rect.top - grow,
		width: rect.width + grow * 2,
		height: rect.height + grow * 2,
	};
}

/**
 * Góc nghiêng 3D suy theo vị trí ô icon trong viewport: đỉnh viewport ⇒
 * +PANEL_TILT_MAX, đáy viewport ⇒ -PANEL_TILT_MAX (tuyến tính theo tâm icon).
 */
function tiltFromPosition(rect: RectLike, viewportHeight: number): number {
	const centerY = rect.top + rect.height / 2;
	const t = Math.min(Math.max(centerY / viewportHeight, 0), 1);
	return PANEL_TILT_MAX * (1 - 2 * t);
}

/**
 * Một lớp tự FLIP: mount ra ở `from` rồi chạy về vị trí thật; khi `closing`
 * thì chạy ngược về `to`. Dùng transform nên không đụng tới layout.
 */
function Flipper({
	from,
	to,
	closing,
	onDone,
	className,
	wrapperClassName,
	blur = 0,
	tilt = 0,
	perspective = 0,
	children,
}: {
	from: Flip;
	to: Flip;
	closing: boolean;
	onDone?: () => void;
	/** Class cho lớp trong (lớp bị scale/rotate). */
	className?: string;
	/** Class cho lớp ngoài (định vị/kích thước), lớp này chỉ translate. */
	wrapperClassName?: string;
	/** Blur tối đa (px, cục bộ) — đạt đỉnh giữa hành trình, 0 khi đã tới nơi. */
	blur?: number;
	/** Góc nghiêng 3D tối đa (deg) — đạt đỉnh giữa hành trình, 0 khi đã tới nơi. */
	tilt?: number;
	/** Perspective (px) cho hiệu ứng 3D. */
	perspective?: number;
	children?: ReactNode;
}) {
	const x = useMotionValue(from.x);
	const y = useMotionValue(from.y);
	const sx = useMotionValue(from.sx);
	const sy = useMotionValue(from.sy);

	// "Độ mở" = mức đã về đích (0..1). Mọi hiệu ứng phụ đều suy ra từ đây nên tự
	// đồng bộ cả 2 chiều: đỉnh ở giữa hành trình, trơ về 0 khi modal đứng yên.
	const openness = () => Math.min(Math.max(1 - sx.get(), 0), 1);

	// Blur cục bộ × scale (do transform scale cả filter) = blur thấy trên màn hình.
	const filter = useTransform(() => {
		const amount = blur * openness();
		return amount < 0.1 ? "none" : `blur(${amount.toFixed(2)}px)`;
	});

	// Nghiêng 3D quanh trục X ⇒ tạo tương phản "cạnh trên/cạnh dưới" theo perspective.
	const rotateX = useTransform(() => tilt * openness());

	// Vào: giá trị khởi tạo đã là `from`, animate về identity.
	useLayoutEffect(() => {
		const running = [
			track(animate(x, 0, SPRING)),
			track(animate(y, 0, SPRING)),
			track(animate(sx, 1, SPRING)),
			track(animate(sy, 1, SPRING)),
		];
		return () => {
			for (const animation of running) animation.stop();
		};
	}, [x, y, sx, sy]);

	// Ra: animate về `to`, xong thì báo cho cha unmount.
	useEffect(() => {
		if (!closing) return;
		const running = [
			track(animate(x, to.x, SPRING)),
			track(animate(y, to.y, SPRING)),
			track(animate(sx, to.sx, SPRING)),
			track(animate(sy, to.sy, SPRING)),
		];
		Promise.all(running.map((animation) => animation.finished)).then(
			() => onDone?.(),
			() => onDone?.(),
		);
		return () => {
			for (const animation of running) animation.stop();
		};
	}, [closing, to, x, y, sx, sy, onDone]);

	return (
		// Lớp NGOÀI chỉ translate. Nhờ vậy `perspective` của lớp trong KHÔNG áp lên
		// phép dịch chuyển — nếu không, lúc panel bị scale về 0 thì đoạn dịch chuyển
		// lớn (từ tâm panel ra icon Dock) sẽ bị perspective kéo giãn thành một vệt trắng.
		<motion.div style={{ x, y }} className={wrapperClassName}>
			<motion.div
				className={className}
				style={{
					scaleX: sx,
					scaleY: sy,
					rotateX,
					filter,
					...(perspective > 0 ? { transformPerspective: perspective } : null),
				}}
			>
				{children}
			</motion.div>
		</motion.div>
	);
}

type ModalTransition = {
	/** Rect ô icon ở Dock lúc MỞ (kích thước đang hover). */
	origin: DOMRect;
	/** Rect ô icon ở Dock lúc ĐÓNG (đã hết hover), nếu có. */
	closeOrigin: DOMRect | null;
	closing: boolean;
	/** Layer nằm NGOÀI transform của panel — nơi icon "bay" được portal vào. */
	overlayEl: HTMLElement | null;
};

const ModalTransitionContext = createContext<ModalTransition | null>(null);

export function useModalTransition() {
	const ctx = useContext(ModalTransitionContext);
	if (!ctx) {
		throw new Error("useModalTransition phải được dùng bên trong <Modal>");
	}
	return ctx;
}

/**
 * Icon bay của Modal. Viết nó bên trong `children` (như nội dung app bình thường),
 * nó sẽ tự portal ra layer overlay nằm ngoài panel để bay độc lập, không méo.
 */
export function ModalHeroIcon({
	className,
	children,
}: {
	className?: string;
	children?: ReactNode;
}) {
	const { origin, closeOrigin, closing, overlayEl } = useModalTransition();
	const [target, setTarget] = useState<DOMRect | null>(null);

	// Đo rect đích của chính nó (trong overlay, không bị scale). Dùng callback ref
	// vì div đo chỉ mount SAU khi overlayEl đã sẵn sàng.
	const measureRef = useCallback((node: HTMLDivElement | null) => {
		if (node) setTarget(node.getBoundingClientRect());
	}, []);

	const from = useMemo(
		() => (target ? flipTo(target, origin) : null),
		[target, origin],
	);
	const to = useMemo(
		() => (target ? flipTo(target, closeOrigin ?? origin) : null),
		[target, closeOrigin, origin],
	);

	if (!overlayEl) return null;

	return createPortal(
		from && to ? (
			<Flipper
				from={from}
				to={to}
				closing={closing}
				wrapperClassName={className}
				className="size-full"
			>
				{children}
			</Flipper>
		) : (
			<div
				ref={measureRef}
				className={className}
				style={{ visibility: "hidden" }}
			>
				{children}
			</div>
		),
		overlayEl,
	);
}

/**
 * Nội dung đứng yên trong layer overlay của Modal — cùng hệ toạ độ với
 * `ModalHeroIcon` nhưng không bay. Dùng cho tiêu đề, toolbar... để không bị
 * panel scale/clip/scroll.
 */
export function ModalOverlay({
	className,
	delay = 0.18,
	children,
}: {
	className?: string;
	/** Trễ fade-in để nội dung không hiện trước khi panel kịp mở. */
	delay?: number;
	children?: ReactNode;
}) {
	const { overlayEl, closing } = useModalTransition();

	if (!overlayEl) return null;

	return createPortal(
		<motion.div
			className={className}
			initial={{ opacity: 0 }}
			animate={{ opacity: closing ? 0 : 1 }}
			transition={{
				duration: 0.18,
				ease: "easeOut",
				delay: closing ? 0 : delay,
			}}
		>
			{children}
		</motion.div>,
		overlayEl,
	);
}

function ModalBody({
	origin,
	closeOrigin,
	panelClassName,
	closing,
	onClose,
	onExited,
	children,
}: {
	origin: DOMRect;
	closeOrigin: DOMRect | null;
	panelClassName?: string;
	closing: boolean;
	onClose: () => void;
	onExited: () => void;
	children?: ReactNode;
}) {
	const panelRef = useRef<HTMLDivElement>(null);
	const backdropOpacity = useMotionValue(0);
	const [panelTarget, setPanelTarget] = useState<DOMRect | null>(null);
	const [overlayEl, setOverlayEl] = useState<HTMLDivElement | null>(null);

	// Đo rect đích của panel rồi mới dựng lớp đã animate (tránh nháy).
	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (panel) setPanelTarget(panel.getBoundingClientRect());
	}, []);

	useLayoutEffect(() => {
		track(animate(backdropOpacity, 1, FADE));
	}, [backdropOpacity]);

	useEffect(() => {
		if (closing) track(animate(backdropOpacity, 0, FADE));
	}, [closing, backdropOpacity]);

	// Panel bắt đầu/kết thúc ở rect ô icon, phóng to thêm PANEL_ORIGIN_GROW px mỗi phía.
	const panelFrom = useMemo(
		() =>
			panelTarget
				? flipTo(panelTarget, inflate(origin, PANEL_ORIGIN_GROW))
				: null,
		[panelTarget, origin],
	);
	const panelTo = useMemo(
		() =>
			panelTarget
				? flipTo(panelTarget, inflate(closeOrigin ?? origin, PANEL_ORIGIN_GROW))
				: null,
		[panelTarget, closeOrigin, origin],
	);

	// Góc nghiêng suy theo vị trí mở trong viewport (thay cho hằng số cố định).
	const tilt = useMemo(
		() => tiltFromPosition(origin, window.innerHeight),
		[origin],
	);

	const ctx = useMemo<ModalTransition>(
		() => ({ origin, closeOrigin, closing, overlayEl }),
		[origin, closeOrigin, closing, overlayEl],
	);

	if (!panelTarget || !panelFrom || !panelTo) {
		return (
			<ModalTransitionContext.Provider value={ctx}>
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					{/* Mô phỏng đúng chuỗi bố cục luc render thật để đo cho chuẩn. */}
					<div className="relative w-full" style={{ visibility: "hidden" }}>
						<div className="w-full">
							<div ref={panelRef} className={panel({ class: panelClassName })}>
								{children}
							</div>
						</div>
					</div>
				</div>
			</ModalTransitionContext.Provider>
		);
	}

	return (
		<ModalTransitionContext.Provider value={ctx}>
			<div className="fixed inset-0 z-999 flex items-center justify-center">
				<motion.div
					className="absolute inset-0 size-full bg-stone-500/20 dark:bg-stone-900/20 backdrop-blur-md"
					style={{ opacity: backdropOpacity }}
					data-cuelume-close
					onClick={onClose}
				/>
				<motion.div
					className="relative w-full pointer-events-none"
					role="dialog"
					aria-modal="true"
				>
					<Flipper
						from={panelFrom}
						to={panelTo}
						closing={closing}
						onDone={onExited}
						blur={PANEL_BLUR}
						tilt={tilt}
						perspective={PANEL_PERSPECTIVE}
						wrapperClassName="w-full"
						className={panel({ class: panelClassName })}
					>
						{children}
					</Flipper>

					{/*
					  Layer cho icon bay: neo theo box ĐO ĐƯỢC của panel nên khớp dù
					  panel full-width.
					*/}
					<div
						ref={setOverlayEl}
						className="pointer-events-none fixed"
						style={{
							left: panelTarget.left,
							top: panelTarget.top,
							width: panelTarget.width,
							height: panelTarget.height,
						}}
					/>
				</motion.div>
			</div>
		</ModalTransitionContext.Provider>
	);
}

export default function Modal({
	isOpen,
	onClose,
	origin,
	closeOrigin = null,
	panelClassName,
	onExited,
	isLift = false,
	children,
}: {
	isOpen: boolean;
	onClose: () => void;
	/** Rect (viewport) của ô icon ở Dock lúc bấm — gốc cho animation MỞ. */
	origin: DOMRect | null;
	/** Rect (viewport) đo lúc ĐÓNG — đích cho animation đóng (icon đã hết hover). */
	closeOrigin?: DOMRect | null;
	panelClassName?: string;
	/** Gọi khi animation đóng đã chạy xong (lớp đã đáp về Dock). */
	onExited?: () => void;
	/** Thu nhỏ toàn bộ vùng `[data-modal-lift]` khi modal mở để tạo chiều sâu. */
	isLift?: boolean;
	children?: ReactNode;
}) {
	const [mounted, setMounted] = useState(isOpen);

	useModalLift(isLift && origin !== null, isOpen);

	// `closeOrigin` được đo khi trang đang lift nên đã bị scale. Nghịch đảo về
	// hệ toạ độ layout trước khi dùng làm đích FLIP, nếu không panel sẽ đáp lệch.
	const resolvedCloseOrigin = useMemo(
		() => (isLift && closeOrigin ? unliftRect(closeOrigin) : closeOrigin),
		[isLift, closeOrigin],
	);

	// Khoá scroll khi modal đang mở VÀ suốt animation đóng (mounted = false khi xong).
	useScrollLock(mounted);

	useEffect(() => {
		if (isOpen) setMounted(true);
	}, [isOpen]);

	const handleExited = useCallback(() => {
		setMounted(false);
		onExited?.();
	}, [onExited]);

	if (!mounted || !origin) return null;

	return createPortal(
		<ModalBody
			origin={origin}
			closeOrigin={resolvedCloseOrigin}
			panelClassName={panelClassName}
			closing={!isOpen}
			onClose={onClose}
			onExited={handleExited}
		>
			{children}
		</ModalBody>,
		document.body,
	);
}
