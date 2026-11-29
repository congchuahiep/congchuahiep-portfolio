import {
	motion,
	useMotionTemplate,
	useMotionValue,
	useSpring,
	useTransform,
} from "motion/react";
import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";
import { cn } from "tailwind-variants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface SpotlightCardProps {
	children?: ReactNode;
	/** Áp cho lớp ngoài cùng (khung chứa, chưa bị nghiêng). */
	className?: string;
	/** Áp cho lớp nội dung sẽ nhích theo con trỏ. */
	contentClassName?: string;
	/** Độ nghiêng tối đa của thẻ, tính bằng độ. Đặt 0 để chỉ còn vệt sáng. */
	tilt?: number;
	/** Độ nhích tối đa của nội dung theo con trỏ, tính bằng px. */
	lift?: number;
	/** Bán kính vệt sáng bám con trỏ, tính bằng px. */
	spotlightSize?: number;
}

const SPRING = { stiffness: 220, damping: 26, mass: 0.6 };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Thẻ có vệt sáng và độ nghiêng bám theo con trỏ.
 *
 * Con trỏ được chuẩn hoá về khoảng 0..1 theo kích thước thẻ, rồi đưa qua
 * `useSpring` để mọi chuyển động đều có quán tính thay vì bám cứng vào chuột.
 * Vị trí chuột được đưa thẳng vào motion value nên không gây re-render React
 * trong lúc di chuyển.
 *
 * Tự tắt nghiêng khi người dùng bật "giảm chuyển động", khi thiết bị không có
 * con trỏ chuột (cảm ứng), và khi con trỏ rời khỏi thẻ.
 */
export default function SpotlightCard({
	children,
	className,
	contentClassName,
	tilt = 6,
	lift = 6,
	spotlightSize = 260,
}: SpotlightCardProps) {
	const prefersReducedMotion = usePrefersReducedMotion();

	const pointerX = useMotionValue(0.5);
	const pointerY = useMotionValue(0.5);

	const x = useSpring(pointerX, SPRING);
	const y = useSpring(pointerY, SPRING);

	const xPercent = useTransform(x, [0, 1], [0, 100]);
	const yPercent = useTransform(y, [0, 1], [0, 100]);

	const rotateX = useTransform(y, [0, 1], [tilt, -tilt]);
	const rotateY = useTransform(x, [0, 1], [-tilt, tilt]);
	const contentX = useTransform(x, [0, 1], [-lift, lift]);
	const contentY = useTransform(y, [0, 1], [-lift, lift]);

	const spotlight = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${xPercent}% ${yPercent}%, color-mix(in oklab, var(--color-primary) 30%, transparent), transparent 70%)`;

	// Chỉ thiết bị có con trỏ mới có "hover"; cảm ứng thì giữ nguyên vị trí.
	const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (prefersReducedMotion || event.pointerType === "touch") return;

		const rect = event.currentTarget.getBoundingClientRect();
		pointerX.set(clamp01((event.clientX - rect.left) / rect.width));
		pointerY.set(clamp01((event.clientY - rect.top) / rect.height));
	};

	const resetPointer = () => {
		pointerX.set(0.5);
		pointerY.set(0.5);
	};

	return (
		<div
			className={cn("group/spotlight relative [perspective:900px]", className)}
			onPointerMove={handlePointerMove}
			onPointerLeave={resetPointer}
			onPointerCancel={resetPointer}
		>
			<motion.div
				className="relative size-full rounded-2xl border bg-background/60"
				style={{ rotateX, rotateY }}
				whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
				transition={{ type: "spring", stiffness: 260, damping: 24 }}
			>
				<motion.div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
					style={{ background: spotlight }}
				/>

				<motion.div
					className={cn("relative h-full", contentClassName)}
					style={{ x: contentX, y: contentY }}
				>
					{children}
				</motion.div>
			</motion.div>
		</div>
	);
}
