import {
	type KeyboardEvent,
	type PointerEvent,
	useId,
	useRef,
	useState,
} from "react";
import { cn } from "tailwind-variants";

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const SWEEP = MAX_ANGLE - MIN_ANGLE;
const GROOVE_COUNT = 64;
const BAND_SUBDIVISION = 3;
const DIAL_RADIUS = 0.3;
const FACE_INSET = 0.5 - DIAL_RADIUS;
const BAND_INNER = 0.36;
const BAND_MINOR_OUTER = 0.358;
const BAND_STEP_OUTER = 0.395;
const DEAD_ZONE = 18;

interface KnobProps {
	value?: number;
	defaultValue?: number;
	onChange?: (value: number) => void;
	min?: number;
	max?: number;
	step?: number;
	/** Kích thước tối đa (px); knob tự thu nhỏ theo bề rộng container. */
	size?: number;
	label?: string;
	formatValue?: (value: number) => string;
	className?: string;
}

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

const pointerAngle = (x: number, y: number) =>
	Math.atan2(y, x) * (180 / Math.PI) + 90;

const toKnobAngle = (angle: number) => {
	const shifted = angle > 180 ? angle - 360 : angle;

	return shifted < MIN_ANGLE || shifted > MAX_ANGLE ? null : shifted;
};

export default function Knob({
	value,
	defaultValue = 0,
	onChange,
	min = 0,
	max = 10,
	step = 1,
	size = 168,
	label = "Giá trị",
	formatValue,
	className,
}: KnobProps) {
	const [innerValue, setInnerValue] = useState(defaultValue);
	const current = clamp(value ?? innerValue, min, max);
	const ratio = max === min ? 0 : (current - min) / (max - min);
	const rotation = MIN_ANGLE + ratio * SWEEP;

	const knobRef = useRef<HTMLDivElement>(null);
	const dragging = useRef(false);
	const [pressed, setPressed] = useState(false);

	const commit = (next: number) => {
		const snapped = min + Math.round((next - min) / step) * step;
		const bounded = clamp(Number(snapped.toFixed(6)), min, max);

		if (bounded === current) return;

		setInnerValue(bounded);
		onChange?.(bounded);
	};

	const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
		const rect = knobRef.current?.getBoundingClientRect();
		if (!rect) return;

		const x = event.clientX - rect.left - rect.width / 2;
		const y = event.clientY - rect.top - rect.height / 2;

		// Dead zone giữ tỉ lệ với kích thước đang hiển thị, không cố định 18px.
		const deadZone = DEAD_ZONE * (rect.width / size);
		if (Math.hypot(x, y) < deadZone) return;

		const knobAngle = toKnobAngle(pointerAngle(x, y));
		if (knobAngle === null) return;

		commit(min + ((knobAngle - MIN_ANGLE) / SWEEP) * (max - min));
	};

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		dragging.current = true;
		setPressed(true);
		event.currentTarget.setPointerCapture(event.pointerId);
		handlePointer(event);
	};

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (dragging.current) handlePointer(event);
	};

	const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
		dragging.current = false;
		setPressed(false);

		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const big = (max - min) / 10;
		const delta = {
			ArrowRight: step,
			ArrowUp: step,
			ArrowLeft: -step,
			ArrowDown: -step,
			PageUp: big,
			PageDown: -big,
		}[event.key];

		const jump =
			event.key === "Home" ? min : event.key === "End" ? max : undefined;

		if (delta === undefined && jump === undefined) return;

		event.preventDefault();
		commit(jump ?? current + (delta as number));
	};

	const display = formatValue ? formatValue(current) : String(current);
	const slotCount = Math.max(2, display.length);
	const lcdSlots = Array.from(
		{ length: slotCount },
		(_, index) => display[display.length - slotCount + index] ?? "",
	);
	const center = size / 2;
	const clipId = `knob-face-${useId().replace(/:/g, "")}`;

	const faceRadius = DIAL_RADIUS * size;
	const grooveOuter = faceRadius - size * 0.004;
	const grooveInner = faceRadius - size * 0.035;
	const bandInner = BAND_INNER * size;
	const bandMinorOuter = BAND_MINOR_OUTER * size;
	const bandStepOuter = BAND_STEP_OUTER * size;

	const steps = Math.max(1, Math.round((max - min) / step));
	const bandCount = steps * BAND_SUBDIVISION + 1;

	return (
		<div
			className={cn("w-full min-w-0", className)}
			style={{ maxWidth: size, containerType: "inline-size" }}
		>
			<div
				ref={knobRef}
				role="slider"
				tabIndex={0}
				aria-label={label}
				aria-valuemin={min}
				aria-valuemax={max}
				aria-valuenow={current}
				aria-valuetext={display}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerUp}
				onKeyDown={onKeyDown}
				className={cn(
					"relative touch-none rounded-full select-none",
					"outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary",
					"cursor-grab active:cursor-grabbing",
				)}
				style={{ width: "100%", aspectRatio: "1" }}
			>
				<div
					className={cn(
						"absolute inset-0 transition-transform duration-150",
						pressed && "scale-95",
					)}
				>
					<div
						className={cn(
							"absolute rounded-full border border-black/10",
							"bg-[radial-gradient(circle_at_35%_28%,white,oklch(97%_0.005_250)_55%,oklch(92%_0.01_250))]",
							"shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_8px_20px_-8px_rgba(0,0,0,0.35)]",
							"dark:bg-[radial-gradient(circle_at_35%_28%,oklch(38%_0.01_250),oklch(28%_0.01_250))]",
						)}
						style={{ inset: `${FACE_INSET * 100}%` }}
					/>

					<svg
						aria-hidden="true"
						className="absolute inset-0 size-full"
						viewBox={`0 0 ${size} ${size}`}
					>
						<defs>
							<clipPath id={clipId}>
								<circle cx={center} cy={center} r={faceRadius - 1} />
							</clipPath>
						</defs>

						<g clipPath={`url(#${clipId})`}>
							{Array.from({ length: GROOVE_COUNT }, (_, index) => (
								<line
									key={index}
									x1={center}
									y1={center - grooveOuter}
									x2={center}
									y2={center - grooveInner}
									strokeLinecap="round"
									strokeWidth={1.5}
									transform={`rotate(${(index * 360) / GROOVE_COUNT} ${center} ${center})`}
									className="stroke-foreground/15"
								/>
							))}
						</g>
					</svg>

					<div
						aria-hidden="true"
						className="absolute inset-0"
						style={{ transform: `rotate(${rotation}deg)` }}
					>
						<span
							className="absolute left-1/2 block -translate-x-1/2 rounded-sm bg-rose-400 shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
							style={{
								top: "26%",
								width: `${(6 / size) * 100}%`,
								height: `${(12 / size) * 100}%`,
							}}
						/>
					</div>
				</div>

				<svg
					aria-hidden="true"
					className="absolute inset-0 size-full"
					viewBox={`0 0 ${size} ${size}`}
				>
					{Array.from({ length: bandCount }, (_, index) => {
						const tickAngle = MIN_ANGLE + (index / (bandCount - 1)) * SWEEP;
						const valueAt = min + (index / (bandCount - 1)) * (max - min);
						const isStep = index % BAND_SUBDIVISION === 0;
						const active = valueAt <= current + 1e-6;

						return (
							<line
								key={index}
								x1={center}
								y1={center - (isStep ? bandStepOuter : bandMinorOuter)}
								x2={center}
								y2={center - bandInner}
								strokeLinecap="round"
								strokeWidth={isStep ? 2 : 1.5}
								transform={`rotate(${tickAngle} ${center} ${center})`}
								className={active ? "stroke-rose-400" : "stroke-foreground/25"}
							/>
						);
					})}
				</svg>
			</div>

			<div
				className="mx-auto grid justify-center border bg-emerald-100 font-segment7 text-muted-foreground tabular-nums saturate-30 inset-shadow-[0_1px_5px_rgba(0,0,0,0.2)] dark:bg-emerald-950"
				style={{
					width: `${(64 / size) * 100}cqw`,
					marginTop: `${(-16 / size) * 100}cqw`,
					marginBottom: `${(32 / size) * 100}cqw`,
					paddingInline: `${(12 / size) * 100}cqw`,
					paddingTop: `${(4 / size) * 100}cqw`,
					borderRadius: `${(8 / size) * 100}cqw`,
					fontSize: `${(20 / size) * 100}cqw`,
					lineHeight: 1.4,
					gridTemplateColumns: `repeat(${slotCount}, ${(11 / size) * 100}cqw)`,
				}}
			>
				{lcdSlots.map((char, index) => (
					<span key={index} className="grid place-items-center">
						<span
							aria-hidden="true"
							className="col-start-1 row-start-1 opacity-20"
						>
							8
						</span>
						<span className="col-start-1 row-start-1">{char}</span>
					</span>
				))}
			</div>
		</div>
	);
}
