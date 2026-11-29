import { scrollInfo } from "motion";

export interface ParallaxOptions {
	/**
	 * Subtree to search for `data-parallax` and `data-parallax-words`
	 * elements in. Defaults to `document`.
	 */
	root?: ParentNode;
	/**
	 * Height of the resting band kept centred in the viewport, as a fraction
	 * of the viewport height. Defaults to `0.3`, i.e. the middle 30vh. Each
	 * element can override it with `data-parallax-zone`, `data-parallax-zone-top`
	 * or `data-parallax-zone-bottom`.
	 */
	restZone?: number;
}

/** A band edge: `relative` values are a fraction of the viewport height. */
interface Inset {
	relative: boolean;
	value: number;
}

interface ParallaxItem {
	element: HTMLElement;
	/** Speed applied while the element is above the resting band. */
	speedAbove: number;
	/** Speed applied while it is below the band, with the word order mirrored. */
	speedBelow: number;
	/** Distance from the top of the viewport to the top of the resting band. */
	topInset: Inset;
	/** Distance from the bottom of the viewport to the bottom of the band. */
	bottomInset: Inset;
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

// `""` => `"0px"`, `"24"` => `"24px"`, `"1.5rem"` => `"1.5rem"`.
const parseClipLength = (value: string) => {
	const trimmed = value.trim();
	if (trimmed === "") return "0px";

	return /^-?[\d.]+$/.test(trimmed) ? `${trimmed}px` : trimmed;
};

const parseRestZone = (value: string | undefined, fallback: number) => {
	if (value == null || value.trim() === "") return fallback;

	const zone = Number(value);
	if (!Number.isFinite(zone)) return fallback;

	return Math.min(1, Math.max(0, zone));
};

// `"0.3"`, `"30%"` and `"30vh"` count from the viewport height; `"120px"` is
// absolute.
const parseInset = (value: string | undefined): Inset | null => {
	if (value == null || value.trim() === "") return null;

	const trimmed = value.trim();
	const amount = Number.parseFloat(trimmed);
	if (!Number.isFinite(amount)) return null;

	if (trimmed.endsWith("px")) {
		return { relative: false, value: Math.max(0, amount) };
	}

	const fraction =
		trimmed.endsWith("%") || trimmed.endsWith("vh") ? amount / 100 : amount;

	return { relative: true, value: Math.min(1, Math.max(0, fraction)) };
};

const insetToPx = (inset: Inset, viewportHeight: number) =>
	inset.relative ? inset.value * viewportHeight : inset.value;

// `data-parallax-zone` is the shorthand for a centred band; the explicit
// `data-parallax-zone-top` / `-bottom` win over it edge by edge.
const resolveInsets = (element: HTMLElement, fallbackZone: number) => {
	const zone = parseRestZone(element.dataset.parallaxZone, fallbackZone);
	const centred: Inset = { relative: true, value: (1 - zone) / 2 };

	return {
		top: parseInset(element.dataset.parallaxZoneTop) ?? centred,
		bottom: parseInset(element.dataset.parallaxZoneBottom) ?? centred,
	};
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
 * - `data-parallax-clip="24"` (word groups only) hides whatever drifts more
 *   than that below the element's box, so words slide in from behind its
 *   bottom edge instead of overlapping the content underneath. A bare
 *   `data-parallax-clip` clips at the box edge itself; the value is a bare
 *   number (px) or any CSS length.
 * - `data-parallax-zone="0.5"` is the shorthand for a centred resting band on
 *   that element only (a fraction of the viewport height): a wider band rests
 *   longer and travels less.
 * - `data-parallax-zone-top="0.3"` / `data-parallax-zone-bottom="120px"`
 *   place the band's edges explicitly, as a distance from the top / bottom of
 *   the viewport, so the two sides can differ — e.g. a larger bottom inset
 *   stops the words short of the content underneath. Values are a bare
 *   fraction (`0.3`), a percentage (`30%`), `vh`, or `px`.
 *
 * An element rests at its natural position while its centre is inside a band
 * around the middle of the viewport (the middle 30vh by default) and scrolls
 * at its own speed outside of it, so the motion always eases back to the
 * original position as the element reaches the centre of the screen and only
 * plays while entering or leaving the viewport.
 *
 * For word groups the fan mirrors across the band: the first word leads the
 * block out through the top, the last word leads it in from the bottom.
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
		const speed = parseSpeed(element.dataset.parallax);

		const insets = resolveInsets(element, restZone);

		items.push({
			element,
			speedAbove: speed,
			speedBelow: speed,
			topInset: insets.top,
			bottomInset: insets.bottom,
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

		const insets = resolveInsets(element, restZone);

		// The element itself never moves in word mode, so it can clip the words
		// that drift too far below it, allowing them to slide in from behind its
		// bottom edge.
		const clip = element.dataset.parallaxClip;
		if (clip !== undefined) {
			const bottom = parseClipLength(clip);

			element.style.clipPath = `inset(-100000px -100000px -${bottom} -100000px)`;
		}

		words.forEach((word, index) => {
			const mix = words.length > 1 ? index / (words.length - 1) : 0;

			items.push({
				element: word,
				// Above the band the first word leads the block out; below the
				// band the order mirrors, so the last word leads it in.
				speedAbove: from + (to - from) * mix,
				speedBelow: from + (to - from) * (1 - mix),
				topInset: insets.top,
				bottomInset: insets.bottom,
				center: 0,
				applied: Number.NaN,
			});
		});
	}

	if (items.length === 0) return () => {};

	let active = true;
	let viewportHeight = document.documentElement.clientHeight;

	const update = () => {
		const scrollY = window.scrollY;

		for (const item of items) {
			const bandTop = insetToPx(item.topInset, viewportHeight);
			const bandBottom =
				viewportHeight - insetToPx(item.bottomInset, viewportHeight);

			// Signed distance of the element centre from the resting band, in
			// viewport space: negative above the band, positive below it.
			const position = item.center - scrollY;
			let outside = 0;

			if (position < bandTop) outside = position - bandTop;
			else if (position > bandBottom) outside = position - bandBottom;

			const speed = outside < 0 ? item.speedAbove : item.speedBelow;
			const y = (speed - 1) * outside;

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

	// Lazy content (islands, images, fonts) can settle after this runs and
	// change the document height, invalidating the measured centres. Re-measure
	// whenever the body resizes so the parallax stays accurate.
	let measureFrame = 0;
	const resizeObserver =
		typeof ResizeObserver === "undefined"
			? null
			: new ResizeObserver(() => {
					cancelAnimationFrame(measureFrame);
					measureFrame = requestAnimationFrame(measure);
				});
	resizeObserver?.observe(document.body);

	return () => {
		active = false;
		cancelScroll();
		cancelAnimationFrame(measureFrame);
		resizeObserver?.disconnect();
		window.removeEventListener("resize", onResize);
		window.removeEventListener("load", onResize);

		for (const item of items) {
			item.element.style.transform = "";
		}
	};
};

export default applyParallax;
