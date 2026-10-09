/**
 * Bộ điều khiển tốc độ animation toàn cục, chỉ phục vụ debug.
 *
 * Mọi animation của Dock/Modal đều chạy qua `track()` để có thể tua chậm
 * (speed) hoặc đóng băng (pause) ngay cả khi đang bay giữa chừng.
 */
type TrackedAnimation = {
	speed: number;
	pause: () => void;
	play: () => void;
	finished: Promise<unknown>;
};

const tracked = new Set<TrackedAnimation>();
const listeners = new Set<() => void>();

let speed = 1;
let paused = false;

function notify() {
	for (const listener of listeners) listener();
}

export function track<T extends TrackedAnimation>(animation: T): T {
	tracked.add(animation);
	animation.speed = speed;
	if (paused) animation.pause();

	const release = () => {
		tracked.delete(animation);
	};
	animation.finished.then(release, release);

	return animation;
}

export function getSpeed() {
	return speed;
}

export function getPaused() {
	return paused;
}

export function setSpeed(next: number) {
	speed = next;
	for (const animation of tracked) animation.speed = next;
	notify();
}

export function togglePaused() {
	paused = !paused;
	for (const animation of tracked) {
		if (paused) animation.pause();
		else animation.play();
	}
	notify();
}

export function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
