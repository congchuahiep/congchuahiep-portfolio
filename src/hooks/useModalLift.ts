import { useEffect, useLayoutEffect, useRef } from "react";

export const MODAL_LIFT_SCALE = 0.94;
export const MODAL_LIFT_OFFSET_Y = 12;

const TARGET_SELECTOR = "[data-modal-lift]";
const ACTIVE_ATTRIBUTE = "data-modal-lift-active";

/*
 * Dùng layout effect ở client để lift bắt đầu cùng frame với animation của
 * panel; trên server fallback về useEffect để tránh warning.
 */
const useIsomorphicLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

type LiftTarget = {
	el: HTMLElement;
	originX: number;
	originY: number;
};

type LiftCache = {
	key: string;
	targets: LiftTarget[];
};

function cacheKey() {
	return `${window.scrollY}|${window.innerWidth}|${window.innerHeight}`;
}

function measureTargets(): LiftTarget[] {
	const centerX = document.documentElement.clientWidth / 2;
	const centerY = window.innerHeight / 2;

	return Array.from(
		document.querySelectorAll<HTMLElement>(TARGET_SELECTOR),
	).map((el) => {
		const rect = el.getBoundingClientRect();
		return {
			el,
			originX: centerX - rect.left,
			originY: centerY - rect.top,
		};
	});
}

/**
 * Chuyển một rect từ hệ toạ độ đã bị lift về hệ toạ độ layout thật
 *
 * Khi modal đang mở, `getBoundingClientRect()` của phần tử nằm trong vùng lift
 * đã bị nhân scale. Nếu dùng thẳng rect đó làm đích FLIP thì panel sẽ bay lệch.
 * Đọc ma trận transform hiện tại thay vì dùng hằng số để vẫn đúng khi modal
 * đóng giữa lúc transition đang chạy (hoặc transform bị tắt bởi reduced motion)
 *
 * Công thức nghịch đảo của: q = center + offset + scale * (p - center)
 */
export function unliftRect(rect: DOMRect): DOMRect {
	if (typeof document === "undefined") return rect;

	const el = document.querySelector<HTMLElement>(TARGET_SELECTOR);
	if (!el) return rect;

	const transform = getComputedStyle(el).transform;
	if (!transform || transform === "none") return rect;

	const matrix = new DOMMatrixReadOnly(transform);
	const scale = matrix.a;

	// Ngoài scale thuần thì công thức nghịch đảo không còn đúng; bỏ qua.
	if (scale <= 0 || Math.abs(matrix.b) > 1e-6 || Math.abs(matrix.c) > 1e-6) {
		return rect;
	}

	const centerX = document.documentElement.clientWidth / 2;
	const centerY = window.innerHeight / 2;

	return new DOMRect(
		centerX + (rect.left - centerX - matrix.e) / scale,
		centerY + (rect.top - centerY - matrix.f) / scale,
		rect.width / scale,
		rect.height / scale,
	);
}

/**
 * Làm `main` + `header` (mọi phần tử có `data-modal-lift`) lùi ra sau modal như
 * một mặt phẳng duy nhất.
 */
export function useModalLift(enabled: boolean, open: boolean) {
	const targetsRef = useRef<LiftTarget[] | null>(null);
	const liftedRef = useRef(false);
	const cacheRef = useRef<LiftCache | null>(null);

	useIsomorphicLayoutEffect(() => {
		if (!enabled) {
			if (liftedRef.current) {
				for (const target of targetsRef.current ?? []) {
					target.el.removeAttribute(ACTIVE_ATTRIBUTE);
				}
				liftedRef.current = false;
			}
			return;
		}

		if (open) {
			const key = cacheKey();
			if (cacheRef.current?.key !== key) {
				cacheRef.current = { key, targets: measureTargets() };
			}

			const targets = cacheRef.current.targets;
			targetsRef.current = targets;
			liftedRef.current = targets.length > 0;

			for (const { el, originX, originY } of targets) {
				el.style.setProperty("--modal-lift-origin-x", `${originX}px`);
				el.style.setProperty("--modal-lift-origin-y", `${originY}px`);
				el.style.setProperty("--modal-lift-scale", String(MODAL_LIFT_SCALE));
				el.style.setProperty(
					"--modal-lift-offset-y",
					`${MODAL_LIFT_OFFSET_Y}px`,
				);
				el.setAttribute(ACTIVE_ATTRIBUTE, "");
			}

			if (import.meta.env.DEV && targets.length === 0) {
				console.warn(
					`[Modal] isLift đang bật nhưng không tìm thấy "${TARGET_SELECTOR}".`,
				);
			}

			return;
		}

		if (liftedRef.current) {
			for (const target of targetsRef.current ?? []) {
				target.el.removeAttribute(ACTIVE_ATTRIBUTE);
			}
			liftedRef.current = false;
		}
	}, [enabled, open]);

	// Component bị unmount (điều hướng, đổi điều kiện render...) thì trả trang
	// về trạng thái thường, tránh kẹt transform.
	useEffect(() => {
		return () => {
			for (const { el } of targetsRef.current ?? []) {
				el.removeAttribute(ACTIVE_ATTRIBUTE);
				el.style.removeProperty("--modal-lift-origin-x");
				el.style.removeProperty("--modal-lift-origin-y");
				el.style.removeProperty("--modal-lift-scale");
				el.style.removeProperty("--modal-lift-offset-y");
			}
		};
	}, []);
}
