import {
	Bodies,
	Body,
	Constraint,
	Engine,
	Events,
	Runner,
	World,
} from "matter-js";
import { type ReactNode, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import Gravity, { type GravityRef } from "./Gravity";

/**
 * Hộp đồ chơi treo trên một cái chốt cố định.
 *
 * Chốt không phải bản lề. Ràng buộc duy nhất là "chốt luôn nằm trong khe treo",
 * nên hộp có đủ bậc tự do để trượt trong phần dư của khe, đu đưa và xoay — tất
 * cả đều do trọng lực và quán tính sinh ra, không có script riêng.
 *
 * Hình học dưới đây và `viewBox` của phần bìa cứng phải khớp nhau: khe được
 * đục bằng SVG `fill-rule="evenodd"`, còn khớp vật lý thì clamps chốt vào đúng
 * hình chữ nhật của khe (đã trừ bán kính chốt).
 */
const BOX_W = 240;
const BOX_H = 320;
const HEADER_H = 76;

/**
 * Khe treo: toạ độ tính từ góc trên-trái của hộp, đúng như SVG vẽ ra.
 * Đây là nguồn duy nhất — phần vật lý tự quy đổi sang hệ tâm hộp bên dưới.
 */
const SLOT = { cx: BOX_W / 2, cy: 38, w: 32, h: 14 };

/** Cùng cái khe, trong hệ toạ độ tâm hộp (gốc là tâm hộp). */
const SLOT_LOCAL = { cx: SLOT.cx - BOX_W / 2, cy: SLOT.cy - BOX_H / 2 };

/** Chốt: toạ độ tính từ mép trên khung, bán kính dùng cho cả hình lẫn vật lý. */
const PEG = { y: 72, r: 5, visual: 13 };

/** Vùng mà tâm chốt được phép nằm trong khe. */
const SLOT_HALF_W = SLOT.w / 2 - PEG.r;
const SLOT_HALF_H = SLOT.h / 2 - PEG.r;

/** Trọng lực dùng chung cho hộp và đồ chơi bên trong. */
const GRAVITY = 3;

/** Hệ số ma sát của carton trên chốt kim loại. */
const FRICTION = 0.4;

/** Tâm hộp lúc treo yên: chốt nằm ở mép trên của khe. */
const REST_CENTER_Y = PEG.y - SLOT_LOCAL.cy + SLOT.h / 2 - PEG.r;

/** Transform đầu tiên, dùng cho cả HTML render ở server. */
const REST_TRANSFORM = `translate(0px, ${REST_CENTER_Y - BOX_H / 2}px) rotate(0rad)`;

const HEADER_PATH = [
	`M18 0 H${BOX_W - 18} A18 18 0 0 1 ${BOX_W} 18 V${HEADER_H} H0 V18 A18 18 0 0 1 18 0 Z`,
	`M${SLOT.cx - SLOT.w / 2 + 7} ${SLOT.cy - SLOT.h / 2} H${SLOT.cx + SLOT.w / 2 - 7} A7 7 0 0 1 ${SLOT.cx + SLOT.w / 2 - 7} ${SLOT.cy + SLOT.h / 2} H${SLOT.cx - SLOT.w / 2 + 7} A7 7 0 0 1 ${SLOT.cx - SLOT.w / 2 + 7} ${SLOT.cy - SLOT.h / 2} Z`,
].join(" ");

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

interface HangingToyBoxProps {
	children?: ReactNode;
	className?: string;
}

export default function HangingToyBox({
	children,
	className,
}: HangingToyBoxProps) {
	const arenaRef = useRef<HTMLDivElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const gravityRef = useRef<GravityRef>(null);
	const prefersReducedMotion = usePrefersReducedMotion();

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

			// Pin-in-slot: chốt là điểm cố định, hộp phải luôn bao quanh nó.
			const keepPegInSlot = () => {
				const cos = Math.cos(body.angle);
				const sin = Math.sin(body.angle);
				const dx = peg.x - body.position.x;
				const dy = peg.y - body.position.y;

				// Toạ độ chốt trong hệ toạ độ của hộp.
				const localX = dx * cos + dy * sin;
				const localY = dy * cos - dx * sin;

				const nearX = clamp(localX, -SLOT_HALF_W, SLOT_HALF_W);
				const nearY = clamp(
					localY,
					SLOT_LOCAL.cy - SLOT_HALF_H,
					SLOT_LOCAL.cy + SLOT_HALF_H,
				);

				const offsetX = localX - nearX;
				const offsetY = localY - nearY;
				if (offsetX === 0 && offsetY === 0) return;

				// Vector đẩy hộp đưa về hệ toạ độ thế giới.
				const pushX = offsetX * cos - offsetY * sin;
				const pushY = offsetX * sin + offsetY * cos;

				// `Body.setPosition` tự dời `positionPrev` theo cùng một delta, nên vận tốc
				// không bị cú dịch này bơm thêm.
				Body.setPosition(body, {
					x: body.position.x + pushX,
					y: body.position.y + pushY,
				});

				const length = Math.hypot(pushX, pushY) || 1;
				const nx = pushX / length;
				const ny = pushY / length;

				// Vận tốc tại điểm tiếp xúc (chốt), gồm cả phần quay.
				const rx = peg.x - body.position.x;
				const ry = peg.y - body.position.y;
				const vx = body.velocity.x - body.angularVelocity * ry;
				const vy = body.velocity.y + body.angularVelocity * rx;
				const normalSpeed = vx * nx + vy * ny;
				// `push` hướng ra khỏi ràng buộc, nên chỉ cần triệt khi điểm tiếp xúc
				// đang đi vào trong (vn < 0).
				if (normalSpeed >= 0) return;

				// Xung lực pháp tuyến tại chốt: vừa dời vận tốc, vừa sinh mô-men.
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

				// Ma sát tiếp tuyến tại chốt, chặn bởi μ·|xung pháp tuyến|. Thiếu nó thì
				// hộp trượt qua lại trong khe rất lâu và trông như đang lơ lửng.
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
				// `afterUpdate` chứ không phải `beforeUpdate`: sửa ở đây thì khung hình
				// vừa render đã nằm trong khe, không lộ một nhịp xuyên ra ngoài khi ném mạnh.
				Events.on(engine, "afterUpdate", keepPegInSlot);
			}

			World.add(engine.world, body);

			// Kéo thả bằng pointer events + một `Constraint` tới điểm vừa nắm.
			// Không dùng `Mouse` của Matter: nó gắn `wheel` và gọi `preventDefault`,
			// tức là chặn luôn việc cuộn trang khi con trỏ đi qua khung.
			const canDrag =
				!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches;

			let grabbable: Constraint | null = null;
			let grabbedPointer = -1;

			const onPointerDown = (event: PointerEvent) => {
				if (event.pointerType === "touch" || grabbable) return;

				const rect = arena.getBoundingClientRect();
				const x = event.clientX - rect.left;
				const y = event.clientY - rect.top;

				// Điểm nắm trong hệ toạ độ của hộp, để giữ đúng chỗ đã cầm khi hộp nghiêng.
				const cos = Math.cos(-body.angle);
				const sin = Math.sin(-body.angle);
				const dx = x - body.position.x;
				const dy = y - body.position.y;

				grabbable = Constraint.create({
					pointA: { x, y },
					bodyB: body,
					pointB: { x: dx * cos - dy * sin, y: dx * sin + dy * cos },
					stiffness: 0.12,
					damping: 0.08,
				});
				World.add(engine.world, grabbable);

				grabbedPointer = event.pointerId;
				arena.setPointerCapture(event.pointerId);
			};

			const onPointerMove = (event: PointerEvent) => {
				if (!grabbable) return;

				const rect = arena.getBoundingClientRect();
				grabbable.pointA.x = event.clientX - rect.left;
				grabbable.pointA.y = event.clientY - rect.top;
			};

			const releaseGrab = () => {
				if (!grabbable) return;

				World.remove(engine.world, grabbable);
				grabbable = null;

				if (grabbedPointer !== -1 && arena.hasPointerCapture(grabbedPointer)) {
					arena.releasePointerCapture(grabbedPointer);
				}
				grabbedPointer = -1;
			};

			if (canDrag) {
				arena.addEventListener("pointerdown", onPointerDown);
				arena.addEventListener("pointermove", onPointerMove);
				arena.addEventListener("pointerup", releaseGrab);
				arena.addEventListener("pointercancel", releaseGrab);
			}

			const paint = () => {
				boxElement.style.transform = `translate(${body.position.x - width / 2}px, ${body.position.y - BOX_H / 2}px) rotate(${body.angle}rad)`;
				// Trong hệ của hộp, "xuống" là trọng lực thế giới xoay ngược góc nghiêng.
				gravityRef.current?.setGravity(
					Math.sin(body.angle) * GRAVITY,
					Math.cos(body.angle) * GRAVITY,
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

			teardown = () => {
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
			className={`relative size-full overflow-hidden ${className ?? ""}`}
			ref={arenaRef}
		>
			{/* Chốt: nằm dưới lớp bìa cứng nên chỉ nhìn thấy qua lỗ đục. */}
			<div
				className="absolute left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-br from-neutral-50 via-neutral-200 to-neutral-400 ring-1 ring-black/25 shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
				style={{
					top: PEG.y - PEG.visual / 2,
					width: PEG.visual,
					height: PEG.visual,
				}}
			/>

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
				{/* Khay nhựa trong: đồ chơi sống ở đây. */}
				<div
					className="absolute inset-x-0 bottom-0 rounded-b-2xl border-x border-b border-neutral-300/80 bg-background shadow-lg/30 dark:border-neutral-700"
					style={{ top: HEADER_H }}
				>
					<div className="absolute inset-0 overflow-hidden rounded-b-2xl">
						<Gravity
							ref={gravityRef}
							gravity={{ x: 0, y: GRAVITY }}
							grabCursor={false}
							isDraggable={false}
							autoStart={!prefersReducedMotion}
							className="rounded-b-2xl"
						>
							{children}
						</Gravity>
					</div>

					{/* Vệt sáng và viền trong, vẽ đè lên đồ chơi để ra chất nhựa. */}
					<div className="pointer-events-none absolute inset-0 rounded-b-2xl bg-[linear-gradient(118deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.12)_26%,transparent_44%)]" />
					<div className="pointer-events-none absolute inset-0 rounded-b-2xl inset-shadow-[0_0_12px_10px_rgba(255,255,255,0.65)]" />
					<div className="pointer-events-none absolute inset-0 rounded-b-2xl shadow-[inset_0_1px_3px_rgba(0,0,0,0.14)]" />
				</div>

				{/* Bìa cứng có lỗ đục thật: fill-rule="evenodd" để khe trong suốt. */}
				<svg
					aria-hidden="true"
					className="absolute inset-x-0 top-0 w-full [filter:drop-shadow(0_5px_8px_rgba(0,0,0,0.22))]"
					height={HEADER_H}
					viewBox={`0 0 ${BOX_W} ${HEADER_H}`}
				>
					<defs>
						<linearGradient id="pack-paper" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="currentColor" stopOpacity="0.14" />
							<stop offset="0.45" stopColor="currentColor" stopOpacity="0" />
							<stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
						</linearGradient>
					</defs>
					<path
						className="fill-amber-50 text-amber-900 dark:fill-stone-800 dark:text-black"
						d={HEADER_PATH}
						fillRule="evenodd"
					/>
					<path d={HEADER_PATH} fill="url(#pack-paper)" fillRule="evenodd" />
					<path
						className="fill-none stroke-black/20"
						d={HEADER_PATH}
						fillRule="evenodd"
						strokeWidth={1}
					/>
				</svg>
			</div>
		</div>
	);
}
