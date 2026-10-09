import { useSyncExternalStore } from "react";
import { cn, tv } from "tailwind-variants";
import {
	getPaused,
	getSpeed,
	setSpeed,
	subscribe,
	togglePaused,
} from "@/utils/animationSpeed";

const SPEEDS = [1, 0.5, 0.25, 0.1];

const speedButton = tv({
	base: "rounded-full px-2 py-1 tabular-nums transition-colors",
	variants: {
		active: {
			true: "bg-white text-black",
			false: "hover:bg-white/15",
		},
	},
	defaultVariants: {
		active: false,
	},
});

const pauseButton = tv({
	base: "ml-1 rounded-full px-2 py-1 transition-colors",
	variants: {
		paused: {
			true: "bg-red-500 text-white",
			false: "hover:bg-white/15",
		},
	},
	defaultVariants: {
		paused: false,
	},
});

export default function MotionDebugBar() {
	const speed = useSyncExternalStore(subscribe, getSpeed, getSpeed);
	const paused = useSyncExternalStore(subscribe, getPaused, getPaused);

	return (
		<div
			className={cn(
				"fixed bottom-4 left-4 z-100 flex items-center gap-1 rounded-full",
				"border border-white/20 bg-black/70 px-3 py-2 text-xs text-white",
				"shadow-lg backdrop-blur-md",
			)}
		>
			<span className="pr-1 opacity-60">Speed</span>
			{SPEEDS.map((value) => (
				<button
					key={value}
					type="button"
					onClick={() => setSpeed(value)}
					className={speedButton({ active: speed === value })}
				>
					{value}x
				</button>
			))}
			<button
				type="button"
				onClick={togglePaused}
				className={pauseButton({ paused })}
			>
				{paused ? "Resume" : "Freeze"}
			</button>
		</div>
	);
}
