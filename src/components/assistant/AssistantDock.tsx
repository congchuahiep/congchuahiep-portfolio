import {
	ChatBubbleOvalLeftEllipsisIcon,
	ChevronDownIcon,
} from "@heroicons/react/24/outline";
import {
	animate,
	motion,
	type Transition,
	useMotionValue,
	useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "tailwind-variants";
import AssistantChat from "@/components/assistant/AssistantChat";
import { button } from "@/components/ui/buttonVariants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { track } from "@/utils/animationSpeed";

/** Cạnh nút tròn — cũng chính là khung chat lúc thu nhỏ, nên lúc "đáp" không có gì đổi. */
const FAB = 48;
/** Khoảng cách tới mép dưới/phải của viewport. */
const GAP = 16;
const MAX_W = 380;
const MAX_H = 560;
const RADIUS = 12;
const PANEL_ID = "tro-ly-panel";
/** Nút thu nhỏ nằm lệch lên-trái ngần này so với góc dưới-phải của khung khi mở. */
const FAB_SHIFT = 12;

/** Bung ra: lò xo hơi nảy, cảm giác tấm khung "phình" ra khỏi nút. */
const OPEN: Transition = { type: "spring", visualDuration: 0.5, bounce: 0 };
/** Thu về: lò xo không nảy — nảy ở chiều nhỏ lại thì khung sẽ hẹp hơn cả nút. */
const CLOSE: Transition = { type: "spring", visualDuration: 0.4, bounce: 0 };

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/** Nội suy mượt trong đoạn [from, to] — để các lớp đổi trạng thái không bị gãy. */
const smoothstep = (from: number, to: number, value: number) => {
	const t = clamp01((value - from) / (to - from));
	return t * t * (3 - 2 * t);
};

/**
 * Kích thước khung khi mở: đủ chỗ cho một cuộc chat, không nuốt màn hình.
 *
 * Trả về motion value chứ không phải state, vì các lớp dẫn xuất đọc `size.w/h`
 * trong một closure được tạo ở lần render ĐẦU. Nếu là số thường, sau khi người
 * dùng đổi kích thước cửa sổ, mỗi khung hình của animation sẽ vẫn đọc kích thước
 * cũ. Motion value thì luôn đọc đúng giá trị hiện tại.
 */
function usePanelSize() {
	const w = useMotionValue(MAX_W);
	const h = useMotionValue(MAX_H);

	useEffect(() => {
		const measure = () => {
			w.set(Math.round(Math.min(MAX_W, window.innerWidth - GAP * 2)));
			h.set(Math.round(Math.min(MAX_H, window.innerHeight - GAP * 2 - 72)));
		};

		measure();
		window.addEventListener("resize", measure);

		return () => window.removeEventListener("resize", measure);
	}, [w, h]);

	return { w, h };
}

/**
 * Trợ lý ảo nổi ở góc dưới phải: một nút tròn morph thành khung chat.
 *
 * Cả cú morph chạy bằng MỘT motion value `progress` (0 = nút, 1 = khung). Ba lớp
 * trong cùng một khung, tất cả đều là hàm của con số đó:
 *
 * 1. Mặt nút — vẽ bằng `button({ variant: "primary" })`, nằm dưới nội dung. Suốt
 *    nửa đầu hành trình nó phủ kín khung, nên mắt thấy đúng "cái nút đang phình
 *    ra" chứ không phải khung trắng hiện ngay từ khung hình đầu.
 * 2. Nội dung — luôn ở kích thước cuối và neo góc dưới-phải, **không animate kích
 *    thước**. Nó đứng yên; khung to dần rồi `overflow-hidden` cắt nó ra.
 * 3. Icon — bám góc dưới-phải tới khi khung đủ lớn rồi mờ đi.
 *
 * Chỉ khung gốc đổi `width`/`height`/`borderRadius`, và bằng lò xo. Nội dung không
 * bị scale nên chữ không méo, không bị đẩy đi.
 */
export default function AssistantDock() {
	const prefersReducedMotion = usePrefersReducedMotion();
	const [open, setOpen] = useState(false);
	const size = usePanelSize();

	const inputRef = useRef<HTMLTextAreaElement>(null);
	const fabRef = useRef<HTMLButtonElement>(null);
	const wasOpen = useRef(false);

	// MỘT con số cho cả cú morph: 0 = nút, 1 = khung. Kích thước, bo góc, màu mặt
	// nút và độ hiện của nội dung đều là hàm của nó, nên không thể lệch pha — kể cả
	// khi animation bị ngắt giữa chừng hay máy rớt khung hình. Đây là chỗ bản trước
	// sai: mặt nút chạy bằng một tween riêng 260ms trong khi khung chạy spring 500ms,
	// nên khung còn là một chấm xanh thì màu đã kịp chuyển sang kem.
	const progress = useMotionValue(0);

	useEffect(() => {
		const controls = track(
			animate(
				progress,
				open ? 1 : 0,
				prefersReducedMotion ? { duration: 0 } : open ? OPEN : CLOSE,
			),
		);

		return () => controls.stop();
	}, [open, prefersReducedMotion, progress]);

	const width = useTransform(() => FAB + (size.w.get() - FAB) * progress.get());
	const height = useTransform(
		() => FAB + (size.h.get() - FAB) * progress.get(),
	);
	const radius = useTransform(
		() => FAB / 2 + (RADIUS - FAB / 2) * progress.get(),
	);
	/*
	 * Nút thu nhỏ lệch 8px lên-trái so với góc khung mở, nên lúc morph khung phải
	 * trượt vào chỗ: `shift` là phần còn lệch (8 → 0).
	 *
	 * Nội dung bù lại đúng phần đó (`-shift`), nên toạ độ MÀN HÌNH của nó không đổi
	 * trong suốt hành trình — khung trượt, chữ đứng yên.
	 */
	const shift = useTransform(() => FAB_SHIFT * (1 - progress.get()));
	const offset = useTransform(shift, (value) => GAP + value);
	const contentOffset = useTransform(shift, (value) => -value);
	/**
	 * Icon phải ĐỨNG YÊN: khung trượt 8px về góc màn hình khi mở, nên vùng bấm phải
	 * bù lại đúng phần đó (`+8·progress`) để tâm icon không xê dịch một pixel nào —
	 * nó chỉ thu nhỏ và mờ dần tại chỗ.
	 */
	const iconOffset = useTransform(() => FAB_SHIFT * progress.get());
	/*
	 * Cú morph chia ba nhịp, cả ba đều là hàm của `progress` nên không thể lệch pha.
	 *
	 * Đo trên lò xo 0.44s (bounce 0.2): p=0.1 lúc 48ms, 0.3 lúc 96ms, 0.5 lúc 144ms,
	 * 0.7 lúc 192ms, 0.9 lúc 256ms. Nên mọi cửa sổ dưới đây phải RỘNG — cửa sổ hẹp
	 * 0.2 (như bản trước: 0.44→0.64) chỉ kéo dài ~48ms, mắt đọc đúng một cú "tách"
	 * từ xanh sang trắng, không phải một lần chuyển màu.
	 */
	/**
	 * Mặt nút tan ngay từ đầu và xong trước khi khung kịp to: lúc mặt nút tắt hẳn
	 * (p≈0.45) khung mới ~200/380 chiều ngang. Đây là chỗ sửa cái "sượng": để màu
	 * còn xanh tới lúc khung đã gần đầy thì mắt thấy cả một tấm nền lớn đổi màu
	 * trong vài chục ms — đúng kiểu "tự dưng chuyển sang trắng".
	 */
	const face = useTransform(() => 1 - smoothstep(0.0, 0.45, progress.get()));
	/** Nội dung vào ngay sau đó, chồng nhịp với mặt nút để không có khung rỗng. */
	const body = useTransform(() => smoothstep(0.15, 0.55, progress.get()));
	/**
	 * Icon thu nhỏ và tan đúng vào chỗ nút gửi — nút gửi nằm cách góc ~27px, icon
	 * cách ~24px, nên hai thứ gần như trùng nhau và chỉ cần thu nhỏ là "hoà".
	 */
	const icon = useTransform(() => 1 - smoothstep(0.12, 0.55, progress.get()));
	const iconScale = useTransform(() => icon.get());

	// Bất kỳ phần tử nào mang `[data-open-assistant]` đều mở được khung — ô bento
	// dùng đúng cách này, nên nó không cần biết trợ lý được mount ở đâu.
	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			const target = event.target as Element | null;
			if (!target?.closest("[data-open-assistant]")) return;

			setOpen(true);
		};

		document.addEventListener("click", onClick);

		return () => document.removeEventListener("click", onClick);
	}, []);

	useEffect(() => {
		if (!open) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
		};

		document.addEventListener("keydown", onKeyDown);

		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open]);

	// Focus: chỉ tự đưa vào ô nhập trên thiết bị có con trỏ (trên cảm ứng sẽ bật
	// bàn phím ảo ngay khi vừa mở). Đóng thì trả focus về nút, trừ lần render đầu.
	useEffect(() => {
		if (open) {
			if (!window.matchMedia("(pointer: fine)").matches) return;

			const timer = window.setTimeout(
				() => inputRef.current?.focus({ preventScroll: true }),
				prefersReducedMotion ? 0 : 220,
			);

			return () => window.clearTimeout(timer);
		}

		if (wasOpen.current) fabRef.current?.focus({ preventScroll: true });
	}, [open, prefersReducedMotion]);

	useEffect(() => {
		wasOpen.current = open;
	}, [open]);

	return (
		<motion.div
			className="fixed z-999 overflow-hidden bg-yellow-50 dark:bg-stone-800"
			style={{
				right: offset,
				bottom: offset,
				width,
				height,
				borderRadius: radius,
				// Bóng lớn cho khung chat khi mở, và một bóng nhỏ sát viền để nút tròn
				// 48px vẫn có chiều sâu rõ ràng (bóng lớn spread -16 gần như không thấy).
				boxShadow:
					"0 16px 40px -16px rgba(0,0,0,0.42), 0 6px 14px -4px rgba(0,0,0,0.32), inset 0 0 0 1px var(--border-color)",
			}}
		>
			<motion.div
				aria-hidden
				style={{ opacity: face }}
				className={button({
					variant: "primary",
					className: "pointer-events-none absolute inset-0 rounded-[inherit]",
				})}
			/>

			<motion.div
				style={{
					opacity: body,
					width: size.w,
					height: size.h,
					right: contentOffset,
					bottom: contentOffset,
				}}
				className="absolute"
			>
				<div
					id={PANEL_ID}
					role="dialog"
					aria-label="Trợ lý ảo"
					inert={!open}
					className="flex h-full flex-col"
				>
					<div className="flex h-10 items-center justify-between pr-2 pl-3">
						<span className="text-sm">Hỗ trợ</span>

						<button
							type="button"
							data-cuelume-close
							onClick={() => setOpen(false)}
							aria-label="Thu nhỏ trợ lý ảo"
							className={cn(
								"grid size-6 cursor-pointer place-items-center rounded-full",
								"opacity-60 transition hover:opacity-100 focus-visible:ring-2",
								"focus-visible:ring-primary focus-visible:outline-none",
							)}
						>
							<ChevronDownIcon className="size-4" />
						</button>
					</div>

					<AssistantChat className="min-h-0 flex-1" inputRef={inputRef} />
				</div>
			</motion.div>

			<motion.button
				ref={fabRef}
				type="button"
				data-cuelume-select
				aria-expanded={open}
				aria-controls={PANEL_ID}
				aria-label={open ? "Thu nhỏ trợ lý ảo" : "Mở trợ lý ảo"}
				tabIndex={open ? -1 : 0}
				onClick={() => setOpen(!open)}
				style={{
					opacity: icon,
					scale: iconScale,
					right: iconOffset,
					bottom: iconOffset,
					pointerEvents: open ? "none" : "auto",
				}}
				className={cn(
					"absolute grid size-12 cursor-pointer place-items-center",
					"rounded-full text-primary-foreground transition-[scale] ",
					"active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-primary",
					"focus-visible:ring-offset-2 focus-visible:ring-offset-yellow-50",
					"focus-visible:outline-none dark:focus-visible:ring-offset-stone-800",
				)}
			>
				<ChatBubbleOvalLeftEllipsisIcon className="size-6 stroke-[1.6]" />
			</motion.button>
		</motion.div>
	);
}
