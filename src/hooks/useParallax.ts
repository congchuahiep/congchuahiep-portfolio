import { useEffect, useRef } from "react";
import { applyParallax, type ParallaxOptions } from "@/utils";

/**
 * Gắn parallax scroll của `applyParallax` (`@/utils`) vào một cây React.
 * Trả về ref, gắn ref đó vào element bao quanh các phần tử có
 * `data-parallax` / `data-parallax-words`, ví dụ:
 *
 * ```tsx
 * const ref = useParallax<HTMLDivElement>();
 * return (
 *   <div ref={ref}>
 *     <h1 data-parallax-words="2 1.5">Xin chào! Mình là Hiệp</h1>
 *   </div>
 * );
 * ```
 *
 * Lưu ý: `data-parallax-words` thay text node bằng span (một lần, sau mount),
 * nên chỉ dùng nó cho text tĩnh — với text thay đổi theo state, hãy tự render
 * từng span từ và đặt `data-parallax` riêng cho từng từ.
 */
export function useParallax<T extends HTMLElement = HTMLElement>({
	restZone,
}: Omit<ParallaxOptions, "root"> = {}) {
	const ref = useRef<T>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;

		return applyParallax({ root: element, restZone });
	}, [restZone]);

	return ref;
}
