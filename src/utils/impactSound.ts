const SOURCE = (name: string) => `/sounds/${name}`;

const TIERS = [
	{
		maxSpeed: 1.8,
		gain: 0.7,
		files: [
			SOURCE("lego-click-1.wav"),
			SOURCE("lego-click-2.wav"),
			SOURCE("lego-click-3.wav"),
		],
	},
	{
		maxSpeed: 3.2,
		gain: 0.85,
		files: [
			SOURCE("lego-click-4.wav"),
			SOURCE("lego-click-5.wav"),
			SOURCE("lego-click-6.wav"),
		],
	},
	{
		maxSpeed: Number.POSITIVE_INFINITY,
		gain: 1,
		files: [
			SOURCE("lego-fall-1.wav"),
			SOURCE("lego-fall-2.wav"),
			SOURCE("lego-fall-3.wav"),
		],
	},
];

const LEVEL = 0.7;
const STORAGE_KEY = "volume";
const MAX_VOLUME = 10;

const buffers = new Map<string, AudioBuffer>();
const lastPlayed = new Map<number, number>();

const UNLOCK_EVENTS = [
	"pointerdown",
	"pointerup",
	"click",
	"keydown",
	"touchend",
	"wheel",
] as const;

let context: AudioContext | null = null;
let loading: Promise<void> | null = null;
let unlockBound = false;

const getContext = () => {
	if (context) return context;

	context = new AudioContext();

	return context;
};

/**
 * AudioContext sinh ra khi chưa có cử chỉ thì ở trạng thái "suspended". Ta mở lại ở
 * mọi loại cử chỉ có thể cấp quyền autoplay (click, chạm, phím, lăn chuột) vì
 * trình duyệt chỉ cấp quyền ở một số sự kiện nhất định, và chỉ ở lần thử nào thành
 * công thì mới thôi.
 */
const bindUnlock = () => {
	if (unlockBound || typeof window === "undefined") return;
	unlockBound = true;

	const onGesture = () => {
		if (!context) return;

		if (context.state === "running") {
			for (const event of UNLOCK_EVENTS)
				window.removeEventListener(event, onGesture);

			return;
		}

		void context.resume();
	};

	for (const event of UNLOCK_EVENTS)
		window.addEventListener(event, onGesture, { passive: true });
};

const masterVolume = () => {
	const stored = localStorage.getItem(STORAGE_KEY);
	const value = stored === null ? MAX_VOLUME : Number(stored);
	if (!Number.isFinite(value)) return 1;

	return Math.min(1, Math.max(0, value / MAX_VOLUME));
};

/** Tải và giải mã sẵn toàn bộ file; gọi lại nhiều lần cũng chỉ chạy một lần. */
export function preloadImpactSounds() {
	if (typeof AudioContext === "undefined") return Promise.resolve();
	if (loading) return loading;

	let audio: AudioContext;
	try {
		audio = getContext();
	} catch {
		return Promise.resolve();
	}

	bindUnlock();

	loading = Promise.all(
		TIERS.flatMap((tier) => tier.files).map(async (src) => {
			if (buffers.has(src)) return;

			const response = await fetch(src, { cache: "force-cache" });
			const data = await response.arrayBuffer();
			buffers.set(src, await audio.decodeAudioData(data));
		}),
	)
		.then(() => undefined)
		.catch(() => undefined);

	return loading;
}

export function playImpactSound(speed: number) {
	if (!context || context.state === "suspended" || buffers.size === 0) return;

	const master = masterVolume();
	if (master === 0) return;

	const tierIndex = Math.max(
		0,
		TIERS.findIndex((entry) => speed < entry.maxSpeed),
	);
	const tier = TIERS[tierIndex] ?? TIERS[TIERS.length - 1];

	let index = Math.floor(Math.random() * tier.files.length);
	if (index === lastPlayed.get(tierIndex))
		index = (index + 1) % tier.files.length;
	lastPlayed.set(tierIndex, index);

	const buffer = buffers.get(tier.files[index]);
	if (!buffer) return;

	const source = context.createBufferSource();
	const gain = context.createGain();

	source.buffer = buffer;
	source.playbackRate.value = Math.min(
		1.15,
		Math.max(0.9, 0.95 + speed * 0.03),
	);
	gain.gain.value =
		Math.min(0.9, (0.15 + speed * 0.12) * tier.gain) * master * LEVEL;

	source.connect(gain).connect(context.destination);
	source.start();
}
