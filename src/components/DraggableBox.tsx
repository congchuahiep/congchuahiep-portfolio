import { motion, useMotionValue, useMotionValueEvent } from "framer-motion";
import type React from "react";
import { useRef } from "react";

interface DraggableBoxProps {
	className?: string;
	boxClassName?: string;
	children?: React.ReactNode;
	onDrag?: (deltaX: number, deltaY: number) => void;
	onDragEnd?: (velocityX: number, velocityY: number) => void;
}

const DraggableBox: React.FC<DraggableBoxProps> = ({
	className,
	children,
	onDrag,
	onDragEnd,
}) => {
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const lastX = useRef(0);
	const lastY = useRef(0);

	// Theo dõi vị trí khi kéo
	useMotionValueEvent(x, "change", (latest) => {
		const deltaX = latest - lastX.current;
		if (Math.abs(deltaX) > 0 && onDrag) {
			onDrag(deltaX, 0);
		}
		lastX.current = latest;
	});

	useMotionValueEvent(y, "change", (latest) => {
		const deltaY = latest - lastY.current;
		if (Math.abs(deltaY) > 0 && onDrag) {
			onDrag(0, deltaY);
		}
		lastY.current = latest;
	});

	return (
		<motion.div
			className={`cursor-grab active:cursor-grabbing ${className}`}
			style={{ x, y }}
			drag
			whileDrag={{ zIndex: 100 }}
			dragConstraints={{
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
			}}
			dragElastic={0.4}
			dragTransition={{
				bounceStiffness: 600,
				bounceDamping: 20,
			}}
			whileTap={{ scale: 0.98 }}
			onDragEnd={(_, info) => {
				if (onDragEnd) {
					onDragEnd(info.velocity.x, info.velocity.y);
				}
			}}
		>
			{children}
		</motion.div>
	);
};

export default DraggableBox;
