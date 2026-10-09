import type React from "react";
import { useRef } from "react";
import { cn } from "tailwind-variants";
import DraggableBox from "./DraggableBox";
import Gravity, { type GravityRef } from "./Gravity";

interface GravityBoxProps {
	className?: string;
	boxClassName?: string;
	gravityClassName?: string;
	children?: React.ReactNode;
	gravity?: { x: number; y: number };
	forceMultiplier?: number;
	impulseMultiplier?: number;
	isChildrenDraggable?: boolean;
	debug?: boolean;
}

const GravityToyBox: React.FC<GravityBoxProps> = ({
	className,
	boxClassName,
	gravityClassName,
	children,
	gravity = { x: 0, y: 1 },
	forceMultiplier = 2.0,
	impulseMultiplier = 0.8,
	isChildrenDraggable = false,
	debug = false,
}) => {
	const plasticBox = useRef<DOMRect | null>(null);
	const gravityRef = useRef<GravityRef>(null);

	// Áp dụng lực khi kéo
	const handleDrag = (deltaX: number, deltaY: number) => {
		if (gravityRef.current) {
			// Nhân hệ số lực
			gravityRef.current.applyForce(
				-deltaX * forceMultiplier,
				-deltaY * forceMultiplier,
			);
		}
	};

	// Áp dụng xung lực khi thả
	const handleDragEnd = (velocityX: number, velocityY: number) => {
		if (gravityRef.current) {
			// Nhân hệ số xung lực
			gravityRef.current.applyImpulse(
				-velocityX * impulseMultiplier,
				-velocityY * impulseMultiplier,
			);
		}
	};

	return (
		<DraggableBox
			className={cn(
				"relative cursor-grab active:cursor-grabbing",
				boxClassName,
			)}
			onDrag={handleDrag}
			onDragEnd={handleDragEnd}
		>
			{/* Lỗ hình tròn nhỏ nằm trên chữ TOYBOX */}
			<div className="absolute z-20 mt-4 -translate-x-1/2 left-1/2">
				<div className="w-4.5 h-4.5 bg-blue-600 rounded-full" />
			</div>

			<div className="absolute w-full mt-14"></div>
			{/** biome-ignore lint/a11y/noStaticElementInteractions: Kệ */}
			<div
				className={cn(
					"absolute inset-x-2 top-24 bottom-2 rounded-xl",
					"inset-shadow-[0_0_12px_12px_rgba(255,255,255,0.7)] shadow-[0_0_4px_0px_rgba(0,0,0,0.25)]",
					className,
				)}
				onMouseLeave={() => (plasticBox.current = null)}
				onMouseEnter={(ev) => {
					plasticBox.current = ev.currentTarget.getBoundingClientRect();
				}}
				onMouseMove={(ev) => {
					if (!plasticBox.current) return;
					const x = ev.clientX - plasticBox.current.left;
					const y = ev.clientY - plasticBox.current.top;
					const xPercentage = x / plasticBox.current.width;
					const yPercentage = y / plasticBox.current.height;
					ev.currentTarget.style.setProperty("--x", `${xPercentage * 100}%`);
					ev.currentTarget.style.setProperty("--y", `${yPercentage * 100}%`);
				}}
			>
				<div
					className={cn(
						"absolute inset-shadow-white inset-2 rounded-lg z-10 group",
						"inset-shadow-[0_0_12px_12px_rgba(255,255,255,0.7)] shadow-[0_0_4px_2px_rgba(0,0,0,0.25)]",
						className,
					)}
				>
					<Gravity
						ref={gravityRef}
						gravity={gravity}
						debug={debug}
						grabCursor={false}
						isDraggable={isChildrenDraggable}
						className={cn(
							"overflow-hidden cursor-grab active:cursor-grabbing -z-10",
							gravityClassName,
						)}
					>
						{children}
					</Gravity>
				</div>
				<div
					className={cn(
						"pointer-events-none h-full w-full absolute rounded-t-3xl inset-0",
						"group-hover:bg-[radial-gradient(at_var(--x)_var(--y),rgba(255,255,255,0.4)_20%,transparent_50%)]",
						"z-20",
					)}
				/>
			</div>
		</DraggableBox>
	);
};

export default GravityToyBox;
