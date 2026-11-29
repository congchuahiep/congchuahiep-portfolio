import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Theo dõi tuỳ chọn "giảm chuyển động" của hệ điều hành.
 *
 * An toàn khi render phía server: trong lúc build chưa có `window` nên trả về
 * `false`, rồi cập nhật lại ngay sau khi hydrate.
 */
export function usePrefersReducedMotion() {
	// Luôn bắt đầu bằng `false` để HTML server và lần render đầu ở client khớp
	// nhau; effect bên dưới mới đọc giá trị thật ngay sau khi hydrate.
	const [prefersReduced, setPrefersReduced] = useState(false);

	useEffect(() => {
		const media = window.matchMedia(QUERY);
		const onChange = () => setPrefersReduced(media.matches);

		onChange();
		media.addEventListener("change", onChange);

		return () => media.removeEventListener("change", onChange);
	}, []);

	return prefersReduced;
}
