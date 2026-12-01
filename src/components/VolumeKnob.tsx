import { play, setVolume as setCueVolume } from "cuelume";
import { useCallback, useEffect, useRef, useState } from "react";
import Knob from "./ui/Knob";

const STORAGE_KEY = "volume";
const DEFAULT_VOLUME = 7;
const MAX_VOLUME = 10;
const POLL_MS = 500;

export default function VolumeKnob() {
	const [volume, setVolume] = useState(DEFAULT_VOLUME);
	const previous = useRef(DEFAULT_VOLUME);

	const syncFromStorage = useCallback(() => {
		const stored = localStorage.getItem(STORAGE_KEY);
		const parsed = stored === null ? DEFAULT_VOLUME : Number(stored);
		if (!Number.isFinite(parsed)) return;

		const next = Math.min(MAX_VOLUME, Math.max(0, parsed));
		setVolume(next);
		previous.current = next;
		setCueVolume(next / MAX_VOLUME);
	}, []);

	useEffect(() => {
		syncFromStorage();

		const onStorage = (event: StorageEvent) => {
			if (event.key === null || event.key === STORAGE_KEY) syncFromStorage();
		};

		let seen = localStorage.getItem(STORAGE_KEY);
		const poll = window.setInterval(() => {
			const current = localStorage.getItem(STORAGE_KEY);
			if (current === seen) return;

			seen = current;
			syncFromStorage();
		}, POLL_MS);

		window.addEventListener("storage", onStorage);

		return () => {
			window.removeEventListener("storage", onStorage);
			window.clearInterval(poll);
		};
	}, [syncFromStorage]);

	const handleVolumeChange = (value: number) => {
		setVolume(value);
		setCueVolume(value / MAX_VOLUME);
		localStorage.setItem(STORAGE_KEY, String(value));

		play("type", {
			direction: value > previous.current ? "forward" : "back",
			volume: 0.3 + (value / MAX_VOLUME) * 0.7,
			emphasis: "subtle",
		});
		previous.current = value;
	};

	return (
		<Knob
			label="Âm lượng"
			value={volume}
			max={MAX_VOLUME}
			onChange={handleVolumeChange}
		/>
	);
}
