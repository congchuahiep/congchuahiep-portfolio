import {
	Bodies,
	Body,
	Constraint,
	Engine,
	Events,
	Runner,
	World,
} from "matter-js";
import {
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { cn } from "tailwind-variants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { playImpactSound, preloadImpactSounds } from "@/utils/impactSound";
import Gravity, { type GravityRef } from "./Gravity";

const BOX_W = 240;
const BOX_H = 320;
const BLISTER_TOP = 76;
const CARD_PAD = 8;

const CARD_FILL = "fill-blue-50";
const CARD_INK = "text-blue-900";

const SLOT = { cx: BOX_W / 2, cy: 40, w: 48, h: 16, bump: 9 };
const SLOT_LOCAL = { cx: SLOT.cx - BOX_W / 2, cy: SLOT.cy - BOX_H / 2 };
const SLOT_R = SLOT.h / 2;

const PEG = { y: 72, r: 2, visual: 8 };

const HOLE_R = SLOT_R - PEG.r;
const HOLE_SPINE = SLOT.w / 2 - SLOT_R;
const HOLE_BUMP_R = SLOT.bump - PEG.r;
const HOLE_BUMP_CY = SLOT_LOCAL.cy - SLOT_R;

const GRAVITY = 5;
const TOY_GRAVITY = 3;
const FRICTION = 0.4;

const GRAVITY_PER_UNIT = 0.001 * 16.666 ** 2;
const MAX_SHAKE = 12;
const SWING_KICK = 0.02;
const SWING_LIMIT = 0.06;
const TAP_SWING_MIN = 0.035;
const TAP_SWING_RANGE = 0.035;
const IMPACT_THROTTLE_MS = 70;
const MIN_IMPACT_SPEED = 0.8;
const HAND_SHAKE_GAIN = 1.2;
const RATTLE_FRAMES = 22;
const RATTLE_BOOST = 2.2;
const RELEASE_SPIN = 0.01;
const RELEASE_SPIN_MAX = 0.03;

const REST_CENTER_Y = PEG.y - (HOLE_BUMP_CY - HOLE_BUMP_R);
const REST_TRANSFORM = `translate(0px, ${REST_CENTER_Y - BOX_H / 2}px) rotate(0rad)`;

const CARD_PATH = [
	`M18 0 H${BOX_W - 18} A18 18 0 0 1 ${BOX_W} 18 V${BOX_H - 18} A18 18 0 0 1 ${BOX_W - 18} ${BOX_H} H18 A18 18 0 0 1 0 ${BOX_H - 18} V18 A18 18 0 0 1 18 0 Z`,
	[
		`M${SLOT.cx - SLOT.w / 2} ${SLOT.cy}`,
		`A${SLOT_R} ${SLOT_R} 0 0 1 ${SLOT.cx - SLOT.w / 2 + SLOT_R} ${SLOT.cy - SLOT_R}`,
		`H${SLOT.cx - SLOT.bump}`,
		`A${SLOT.bump} ${SLOT.bump} 0 0 1 ${SLOT.cx + SLOT.bump} ${SLOT.cy - SLOT_R}`,
		`H${SLOT.cx + SLOT.w / 2 - SLOT_R}`,
		`A${SLOT_R} ${SLOT_R} 0 0 1 ${SLOT.cx + SLOT.w / 2} ${SLOT.cy}`,
		`A${SLOT_R} ${SLOT_R} 0 0 1 ${SLOT.cx + SLOT.w / 2 - SLOT_R} ${SLOT.cy + SLOT_R}`,
		`H${SLOT.cx - SLOT.w / 2 + SLOT_R}`,
		`A${SLOT_R} ${SLOT_R} 0 0 1 ${SLOT.cx - SLOT.w / 2} ${SLOT.cy}`,
		"Z",
	].join(" "),
].join(" ");

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

const clampToHole = (x: number, y: number) => {
	const spineX = clamp(x, -HOLE_SPINE, HOLE_SPINE);
	const dx = x - spineX;
	const dy = y - SLOT_LOCAL.cy;
	const distance = Math.hypot(dx, dy);

	if (distance <= HOLE_R) return { x, y };

	const stadium = {
		x: spineX + (dx / distance) * HOLE_R,
		y: SLOT_LOCAL.cy + (dy / distance) * HOLE_R,
	};

	const bumpY = y - HOLE_BUMP_CY;
	const bumpDistance = Math.hypot(x, bumpY);

	if (bumpDistance <= HOLE_BUMP_R) return { x, y };

	const bump = {
		x: (x / bumpDistance) * HOLE_BUMP_R,
		y: HOLE_BUMP_CY + (bumpY / bumpDistance) * HOLE_BUMP_R,
	};

	const toStadium = Math.hypot(x - stadium.x, y - stadium.y);
	const toBump = Math.hypot(x - bump.x, y - bump.y);

	return toStadium <= toBump ? stadium : bump;
};

interface HangingToyBoxProps {
	children?: ReactNode;
	className?: string;
	sound?: boolean;
}

export default function HangingToyBox({
	children,
	className,
	sound = true,
}: HangingToyBoxProps) {
	const arenaRef = useRef<HTMLDivElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const gravityRef = useRef<GravityRef>(null);
	const prefersReducedMotion = usePrefersReducedMotion();
	const [awake, setAwake] = useState(false);
	const lastImpactAt = useRef(0);

	const playImpact = useCallback(
		({ speed }: { speed: number }) => {
			if (!sound || speed < MIN_IMPACT_SPEED) return;
			if (document.visibilityState !== "visible") return;

			const now = performance.now();
			if (now - lastImpactAt.current < IMPACT_THROTTLE_MS) return;
			lastImpactAt.current = now;

			playImpactSound(speed);
		},
		[sound],
	);

	useEffect(() => {
		const arena = arenaRef.current;
		if (!arena) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;

				setAwake(true);
				observer.disconnect();
			},
			{ threshold: 0.15 },
		);
		observer.observe(arena);

		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		void preloadImpactSounds();
	}, []);

	useEffect(() => {
		const arena = arenaRef.current;
		const boxElement = boxRef.current;
		if (!arena || !boxElement) return;

		let teardown = () => {};
		let lastWidth = -1;

		const setup = () => {
			const { width } = arena.getBoundingClientRect();
			if (width === 0) return;

			lastWidth = width;

			const engine = Engine.create();
			engine.gravity.x = 0;
			engine.gravity.y = GRAVITY;
			engine.positionIterations = 8;

			const body = Bodies.rectangle(width / 2, REST_CENTER_Y, BOX_W, BOX_H, {
				frictionAir: 0.02,
				density: 0.0012,
			});

			const peg = { x: width / 2, y: PEG.y };
			let grabbed = false;

			const pointer = { x: 0, y: 0 };
			const lastPointer = { x: 0, y: 0 };
			const handVelocity = { x: 0, y: 0 };

			const keepPegInSlot = () => {
				const cos = Math.cos(body.angle);
				const sin = Math.sin(body.angle);
				const dx = peg.x - body.position.x;
				const dy = peg.y - body.position.y;

				const localX = dx * cos + dy * sin;
				const localY = dy * cos - dx * sin;

				const near = clampToHole(localX, localY);
				const offsetX = localX - near.x;
				const offsetY = localY - near.y;
				if (offsetX === 0 && offsetY === 0) return;

				const pushX = offsetX * cos - offsetY * sin;
				const pushY = offsetX * sin + offsetY * cos;

				// setPosition tự dời positionPrev nên cú dịch này không sinh vận tốc.
				Body.setPosition(body, {
					x: body.position.x + pushX,
					y: body.position.y + pushY,
				});

				const length = Math.hypot(pushX, pushY) || 1;
				const nx = pushX / length;
				const ny = pushY / length;

				const rx = peg.x - body.position.x;
				const ry = peg.y - body.position.y;
				const vx = body.velocity.x - body.angularVelocity * ry;
				const vy = body.velocity.y + body.angularVelocity * rx;
				const normalSpeed = vx * nx + vy * ny;
				if (normalSpeed >= 0) return;

				const restitution = 0.15;
				const cross = rx * ny - ry * nx;
				const impulse =
					(-(1 + restitution) * normalSpeed) /
					(1 / body.mass + (cross * cross) / body.inertia);

				Body.setVelocity(body, {
					x: body.velocity.x + (impulse * nx) / body.mass,
					y: body.velocity.y + (impulse * ny) / body.mass,
				});
				Body.setAngularVelocity(
					body,
					body.angularVelocity +
						(rx * impulse * ny - ry * impulse * nx) / body.inertia,
				);

				const tangentX = -ny;
				const tangentY = nx;
				const contactVx = body.velocity.x - body.angularVelocity * ry;
				const contactVy = body.velocity.y + body.angularVelocity * rx;
				const tangentSpeed = contactVx * tangentX + contactVy * tangentY;
				const tangentLever = rx * tangentY - ry * tangentX;
				const tangentMass =
					1 / body.mass + (tangentLever * tangentLever) / body.inertia;
				const frictionLimit = FRICTION * Math.abs(impulse);
				const frictionImpulse = clamp(
					-tangentSpeed / tangentMass,
					-frictionLimit,
					frictionLimit,
				);

				Body.setVelocity(body, {
					x: body.velocity.x + (frictionImpulse * tangentX) / body.mass,
					y: body.velocity.y + (frictionImpulse * tangentY) / body.mass,
				});
				Body.setAngularVelocity(
					body,
					body.angularVelocity +
						(rx * frictionImpulse * tangentY -
							ry * frictionImpulse * tangentX) /
							body.inertia,
				);
			};

			if (!prefersReducedMotion) {
				// afterUpdate để khung hình vừa vẽ đã nằm trong lỗ.
				Events.on(engine, "afterUpdate", keepPegInSlot);
			}

			World.add(engine.world, body);

			const canDrag =
				!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches;

			let grabbable: Constraint | null = null;
			let grabbedPointer = -1;

			const tapSwing = () => {
				if (prefersReducedMotion) return;

				const direction = Math.random() < 0.5 ? -1 : 1;
				const strength = TAP_SWING_MIN + Math.random() * TAP_SWING_RANGE;

				Body.setAngularVelocity(
					body,
					clamp(body.angularVelocity + direction * strength, -0.12, 0.12),
				);
				rattleFrames = RATTLE_FRAMES;
			};

			const onPointerDown = (event: PointerEvent) => {
				if (event.pointerType === "touch") {
					tapSwing();
					return;
				}

				if (grabbable) return;

				const rect = arena.getBoundingClientRect();
				const x = event.clientX - rect.left;
				const y = event.clientY - rect.top;

				const cos = Math.cos(-body.angle);
				const sin = Math.sin(-body.angle);
				const dx = x - body.position.x;
				const dy = y - body.position.y;

				pointer.x = x;
				pointer.y = y;
				lastPointer.x = x;
				lastPointer.y = y;
				handVelocity.x = 0;
				handVelocity.y = 0;

				grabbable = Constraint.create({
					pointA: { x, y },
					bodyB: body,
					pointB: { x: dx * cos - dy * sin, y: dx * sin + dy * cos },
					stiffness: 0.25,
					damping: 0.1,
				});
				World.add(engine.world, grabbable);

				grabbed = true;
				arena.style.cursor = "grabbing";

				grabbedPointer = event.pointerId;
				arena.setPointerCapture(event.pointerId);
			};

			const onPointerMove = (event: PointerEvent) => {
				if (!grabbable) return;

				const rect = arena.getBoundingClientRect();
				pointer.x = event.clientX - rect.left;
				pointer.y = event.clientY - rect.top;
				grabbable.pointA.x = pointer.x;
				grabbable.pointA.y = pointer.y;
			};

			const releaseGrab = () => {
				if (!grabbable) return;

				World.remove(engine.world, grabbable);
				grabbable = null;
				grabbed = false;
				arena.style.cursor = "";

				Body.setAngularVelocity(
					body,
					body.angularVelocity +
						clamp(
							-body.velocity.x * RELEASE_SPIN,
							-RELEASE_SPIN_MAX,
							RELEASE_SPIN_MAX,
						),
				);
				rattleFrames = RATTLE_FRAMES;

				if (grabbedPointer !== -1 && arena.hasPointerCapture(grabbedPointer)) {
					arena.releasePointerCapture(grabbedPointer);
				}
				grabbedPointer = -1;
			};

			arena.addEventListener("pointerdown", onPointerDown);
			if (canDrag) {
				arena.addEventListener("pointermove", onPointerMove);
				arena.addEventListener("pointerup", releaseGrab);
				arena.addEventListener("pointercancel", releaseGrab);
			}

			const lastVelocity = { x: 0, y: 0 };

			let rattleFrames = 0;

			const paint = () => {
				boxElement.style.transform = `translate(${body.position.x - width / 2}px, ${body.position.y - BOX_H / 2}px) rotate(${body.angle}rad)`;

				const handVx = pointer.x - lastPointer.x;
				const handVy = pointer.y - lastPointer.y;
				lastPointer.x = pointer.x;
				lastPointer.y = pointer.y;

				const handAx = handVx - handVelocity.x;
				const handAy = handVy - handVelocity.y;
				handVelocity.x = handVx;
				handVelocity.y = handVy;

				const boxAx = (body.velocity.x - lastVelocity.x) / GRAVITY_PER_UNIT;
				const boxAy = (body.velocity.y - lastVelocity.y) / GRAVITY_PER_UNIT;
				lastVelocity.x = body.velocity.x;
				lastVelocity.y = body.velocity.y;

				const shakeX = clamp(
					grabbed ? (handAx / GRAVITY_PER_UNIT) * HAND_SHAKE_GAIN : boxAx,
					-MAX_SHAKE,
					MAX_SHAKE,
				);
				const shakeY = clamp(
					grabbed ? (handAy / GRAVITY_PER_UNIT) * HAND_SHAKE_GAIN : boxAy,
					-MAX_SHAKE,
					MAX_SHAKE,
				);

				const boost = rattleFrames > 0 ? RATTLE_BOOST : 1;
				rattleFrames = Math.max(0, rattleFrames - 1);

				const cos = Math.cos(body.angle);
				const sin = Math.sin(body.angle);
				const localShakeX = shakeX * boost * cos + shakeY * boost * sin;
				const localShakeY = shakeY * boost * cos - shakeX * boost * sin;

				gravityRef.current?.setGravity(
					sin * TOY_GRAVITY - localShakeX,
					cos * TOY_GRAVITY - localShakeY,
				);
			};

			const runner = Runner.create();
			let frame = 0;

			const loop = () => {
				paint();
				frame = requestAnimationFrame(loop);
			};

			if (prefersReducedMotion) {
				paint();
			} else {
				Runner.run(runner, engine);
				frame = requestAnimationFrame(loop);
			}

			let swingDirection = 1;
			const swingObserver = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (!entry.isIntersecting) continue;
						if (grabbed || prefersReducedMotion) continue;

						Body.setAngularVelocity(
							body,
							clamp(
								body.angularVelocity + SWING_KICK * swingDirection,
								-SWING_LIMIT,
								SWING_LIMIT,
							),
						);
						swingDirection *= -1;
					}
				},
				{ threshold: 0.55 },
			);
			swingObserver.observe(arena);

			teardown = () => {
				swingObserver.disconnect();
				cancelAnimationFrame(frame);
				Runner.stop(runner);
				Events.off(engine, "afterUpdate", keepPegInSlot);
				arena.removeEventListener("pointerdown", onPointerDown);
				arena.removeEventListener("pointermove", onPointerMove);
				arena.removeEventListener("pointerup", releaseGrab);
				arena.removeEventListener("pointercancel", releaseGrab);
				releaseGrab();
				World.clear(engine.world, false);
				Engine.clear(engine);
			};
		};

		setup();

		const observer = new ResizeObserver(() => {
			const width = arena.getBoundingClientRect().width;
			if (Math.abs(width - lastWidth) < 4) return;

			teardown();
			setup();
		});
		observer.observe(arena);

		return () => {
			observer.disconnect();
			teardown();
		};
	}, [prefersReducedMotion]);

	return (
		<div
			className={cn("relative size-full cursor-grab", className)}
			ref={arenaRef}
		>
			<div
				className="absolute top-0 left-1/2 will-change-transform"
				ref={boxRef}
				style={{
					width: BOX_W,
					height: BOX_H,
					marginLeft: -BOX_W / 2,
					transform: REST_TRANSFORM,
				}}
			>
				<svg
					aria-hidden="true"
					className={cn(
						"absolute inset-0 size-full overflow-visible",
						"filter-[drop-shadow(0_5px_8px_rgba(0,0,0,0.22))]",
						CARD_INK,
					)}
					viewBox={`0 0 ${BOX_W} ${BOX_H}`}
				>
					<defs>
						<linearGradient id="pack-paper" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="currentColor" stopOpacity="0.14" />
							<stop offset="0.6" stopColor="currentColor" stopOpacity="0" />
							<stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
						</linearGradient>
					</defs>
					<path className={CARD_FILL} d={CARD_PATH} fillRule="evenodd" />
					<path d={CARD_PATH} fill="url(#pack-paper)" fillRule="evenodd" />
					<path
						className="fill-none stroke-black/20 dark:stroke-blue-800"
						d={CARD_PATH}
						fillRule="evenodd"
						strokeWidth={1}
					/>
				</svg>

				<div
					className={cn(
						"absolute",
						"group rounded-xl bg-white/60 ring-1 ring-white/70",
						"shadow-[0_2px_6px_rgba(0,0,0,0.1)]",
						"dark:bg-white/10 dark:ring-white/25",
					)}
					onPointerMove={(event) => {
						const rect = event.currentTarget.getBoundingClientRect();
						event.currentTarget.style.setProperty(
							"--gloss-x",
							`${((event.clientX - rect.left) / rect.width) * 100}%`,
						);
						event.currentTarget.style.setProperty(
							"--gloss-y",
							`${((event.clientY - rect.top) / rect.height) * 100}%`,
						);
					}}
					style={{
						top: BLISTER_TOP,
						left: CARD_PAD,
						right: CARD_PAD,
						bottom: CARD_PAD,
					}}
				>
					<div className="absolute inset-2 overflow-hidden rounded-md bg-blue-50 shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
						{awake && (
							<Gravity
								ref={gravityRef}
								onImpact={playImpact}
								gravity={{ x: 0, y: TOY_GRAVITY }}
								grabCursor={false}
								isDraggable={false}
								autoStart={!prefersReducedMotion}
								className="rounded-md undraggable"
							>
								{children}
							</Gravity>
						)}
						<div className="pointer-events-none absolute inset-0 rounded-md inset-shadow-[0_0_8px_12px_rgba(255,255,255,0.7)]" />
						<div className="pointer-events-none absolute inset-0 rounded-md shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)]" />
					</div>

					<div className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(at_var(--gloss-x,50%)_var(--gloss-y,50%),rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.12)_25%,transparent_55%)] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
				</div>
			</div>

			<div
				className="absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-gradient-to-br from-neutral-50 via-neutral-200 to-neutral-400 ring-1 ring-black/25 shadow-[0_2px_3px_rgba(0,0,0,0.3)]"
				style={{
					top: PEG.y - PEG.visual / 2,
					width: PEG.visual,
					height: PEG.visual,
				}}
			/>
		</div>
	);
}
