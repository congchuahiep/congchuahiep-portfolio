import { scrollInfo } from "motion";

export interface ParallaxOptions {
	/**
	 * Subtree to search for `data-parallax` and `data-parallax-words`
	 * elements in. Defaults to `document`.
	 */
	root?: ParentNode;
	/**
	 * Height of the resting band kept centred in the viewport, as a fraction
	 * of the viewport height. Defaults to `0.5`, i.e. the middle 50vh.
	 */
	restZone?: number;
}

interface ParallaxItem {
	element: HTMLElement;
	speed: number;
	/**
	 * Document-space centre of the element, measured without transforms.
	 * */
	center: number;
	/**
	 * Last applied translateY, in px.
	 * */
	applied: number;
}

const parseSpeed = (value: string | undefined) => {
	if (value == null || value.trim() === "") return 1;

	const speed = Number(value);
	return Number.isFinite(speed) ? speed : 1;
};

// Replaces every word with an inline-block span, keeping nested markup
// (e.g. a differently styled span) and spacing intact.
const splitIntoWords = (element: HTMLElement) => {
	const words: HTMLElement[] = [];
	const textNodes: Text[] = [];

	const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

	let node = walker.nextNode();
	while (node) {
		textNodes.push(node as Text);
		node = walker.nextNode();
	}

	for (const textNode of textNodes) {
		const fragment = document.createDocumentFragment();

		for (const part of textNode.textContent?.split(/(\s+)/) ?? []) {
			if (!part) continue;

			if (/^\s+$/.test(part)) {
				fragment.append(" ");
				continue;
			}

			const word = document.createElement("span");
			word.className = "parallax-word";
			word.style.display = "inline-block";
			word.style.willChange = "transform";
			word.textContent = part;
			fragment.append(word);
			words.push(word);
		}

		textNode.replaceWith(fragment);
	}

	return words;
};

/**
 * Scroll parallax driven by attributes:
 *
 * - `data-parallax="2"` moves the element at 2x the page scroll speed.
 * - `data-parallax-words="2 1"` applies it per word, interpolating the speed
 *   from the first word to the last.
 *
 * An element rests at its natural position while its centre is inside a band
 * around the middle of the viewport (the middle 50vh by default) and scrolls
 * at its own speed outside of it, so the motion always eases back to the
 * original position as the element reaches the centre of the screen and only
 * plays while entering or leaving the viewport.
 *
 * Returns a cleanup function that removes the listeners and resets all
 * transforms. Words that were split stay split.
 */
const applyParallax = ({
	root = document,
	restZone = 0.3,
}: ParallaxOptions = {}) => {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return () => {};
	}

	const items: ParallaxItem[] = [];

	for (const element of root.querySelectorAll<HTMLElement>("[data-parallax]")) {
		items.push({
			element,
			speed: parseSpeed(element.dataset.parallax),
			center: 0,
			applied: Number.NaN,
		});
	}

	for (const element of root.querySelectorAll<HTMLElement>(
		"[data-parallax-words]",
	)) {
		const speeds = (element.dataset.parallaxWords ?? "")
			.split(/\s+/)
			.filter(Boolean)
			.map(Number)
			.filter(Number.isFinite);

		const from = speeds[0] ?? 1;
		const to = speeds[1] ?? from;

		const existing = element.querySelectorAll<HTMLElement>(".parallax-word");
		const words =
			existing.length > 0 ? Array.from(existing) : splitIntoWords(element);

		words.forEach((word, index) => {
			const mix = words.length > 1 ? index / (words.length - 1) : 0;

			items.push({
				element: word,
				speed: from + (to - from) * mix,
				center: 0,
				applied: Number.NaN,
			});
		});
	}

	if (items.length === 0) return () => {};

	let active = true;
	let viewportHeight = document.documentElement.clientHeight;

	const update = () => {
		const bandHalf = (viewportHeight * restZone) / 2;
		const viewportCenter = window.scrollY + viewportHeight / 2;

		for (const item of items) {
			// Signed distance of the element centre from the resting band:
			// negative above the band, positive below it.
			const offset = item.center - viewportCenter;
			let outside = 0;

			if (offset < -bandHalf) outside = offset + bandHalf;
			else if (offset > bandHalf) outside = offset - bandHalf;

			const y = (item.speed - 1) * outside;

			if (y === item.applied) continue;

			item.applied = y;
			item.element.style.transform = `translateY(${y}px)`;
		}
	};

	const measure = () => {
		if (!active) return;

		viewportHeight = document.documentElement.clientHeight;

		for (const item of items) {
			item.element.style.transform = "";
			item.applied = Number.NaN;
		}

		const scrollY = window.scrollY;

		for (const item of items) {
			const rect = item.element.getBoundingClientRect();
			item.center = rect.top + rect.height / 2 + scrollY;
		}

		update();
	};

	measure();

	const cancelScroll = scrollInfo(update);

	const onResize = () => measure();
	window.addEventListener("resize", onResize);
	window.addEventListener("load", onResize);
	document.fonts?.ready.then(() => measure());

	return () => {
		active = false;
		cancelScroll();
		window.removeEventListener("resize", onResize);
		window.removeEventListener("load", onResize);

		for (const item of items) {
			item.element.style.transform = "";
		}
	};
};

export default applyParallax;
