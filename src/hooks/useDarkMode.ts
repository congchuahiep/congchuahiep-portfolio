import { useEffect, useState } from "react";

const readTheme = () => document.documentElement.dataset.theme === "dark";

/**
 * Theo dõi theme đang áp lên `<html data-theme="dark">`.
 *
 * Luôn khởi tạo `false` để HTML server và lần render đầu ở client khớp nhau —
 * effect mới đọc giá trị thật ngay sau khi hydrate. Nhờ vậy island dùng hook
 * này render được phía server (`client:visible`) thay vì buộc phải `client:only`.
 */
export function useDarkMode() {
	const [isDark, setIsDark] = useState(false);

	useEffect(() => {
		const observer = new MutationObserver(() => {
			setIsDark(readTheme());
		});

		setIsDark(readTheme());
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-theme"],
		});

		return () => observer.disconnect();
	}, []);

	return isDark;
}
