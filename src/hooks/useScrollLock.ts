import { useEffect } from "react";

/**
 * Khoá scroll của scroll container ngoài cùng (`<html>`) khi `locked === true`.
 * Bù thêm padding bằng đúng bề rộng scrollbar để tránh giật layout khi scrollbar
 * biến mất. Trả về trạng thái ban đầu khi unlock.
 */
export function useScrollLock(locked: boolean) {
	useEffect(() => {
		if (!locked) return;

		const root = document.documentElement;
		const scrollbarWidth = window.innerWidth - root.clientWidth;
		const prevOverflow = root.style.overflow;
		const prevPaddingRight = root.style.paddingRight;

		root.style.overflow = "hidden";
		if (scrollbarWidth > 0) {
			root.style.paddingRight = `${scrollbarWidth}px`;
		}

		return () => {
			root.style.overflow = prevOverflow;
			root.style.paddingRight = prevPaddingRight;
		};
	}, [locked]);
}
