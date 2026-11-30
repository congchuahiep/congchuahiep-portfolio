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

const VOICES_PER_SOUND = 3;
const LEVEL = 0.7;
const STORAGE_KEY = "volume";
const MAX_VOLUME = 10;

const pool = new Map<string, HTMLAudioElement[]>();
const lastPlayed = new Map<number, number>();

const voicesFor = (src: string) => {
	const existing = pool.get(src);
	if (existing) return existing;

	const voices = Array.from({ length: VOICES_PER_SOUND }, () => {
		const audio = new Audio(src);
		audio.preload = "auto";

		return audio;
	});
	pool.set(src, voices);

	return voices;
};

const masterVolume = () => {
	const stored = localStorage.getItem(STORAGE_KEY);
	const value = stored === null ? MAX_VOLUME : Number(stored);
	if (!Number.isFinite(value)) return 1;

	return Math.min(1, Math.max(0, value / MAX_VOLUME));
};

export function preloadImpactSounds() {
	if (typeof Audio === "undefined" || pool.size > 0) return;

	for (const tier of TIERS) {
		for (const src of tier.files) voicesFor(src);
	}
}

export function playImpactSound(speed: number) {
	if (typeof Audio === "undefined") return;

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

	const voices = voicesFor(tier.files[index]);
	const voice =
		voices.find((audio) => audio.paused || audio.ended) ?? voices[0];

	voice.volume =
		Math.min(0.9, (0.15 + speed * 0.12) * tier.gain) * master * LEVEL;
	voice.playbackRate = Math.min(1.15, Math.max(0.9, 0.95 + speed * 0.03));
	voice.currentTime = 0;
	void voice.play().catch(() => {});
}
