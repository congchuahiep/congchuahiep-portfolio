import React, { useRef } from "react";
import {
	motion,
	useMotionValue,
	useSpring,
	useTransform,
	type MotionValue,
} from "framer-motion";
import { cn } from "@/utils";

// --- Dữ liệu của bạn ---
const sampleApps = [
	{
		id: "zed",
		name: "Zed editor",
		iconLight: "/icons/zed-light.png",
		iconDark: "/icons/zed-dark.png",
	},
	{
		id: "notion",
		name: "Notion",
		iconLight: "/icons/notion-light.png",
		iconDark: "/icons/notion-dark.png",
	},
	{
		id: "excalidraw",
		name: "Excalidraw",
		iconLight: "/icons/excalidraw.png",
	},
	{
		id: "powertoys",
		name: "Powertoys",
		iconLight: "/icons/powertoys.png",
	},
	{
		id: "davinci-resolve",
		name: "DaVinci Resolve",
		iconLight: "/icons/davinci-resolve-light.png",
		iconDark: "/icons/davinci-resolve-dark.png",
	},
	{
		id: "youtube-music",
		name: "YouTube Music",
		iconLight: "/icons/youtube-music-light.png",
		iconDark: "/icons/youtube-music-dark.png",
	},
	{
		id: "raycast",
		name: "Raycast",
		iconLight: "/icons/raycast-light.png",
	},
];

// --- Cấu hình Animation ---
const BASE_WIDTH = 50; // Kích thước cơ bản
const HOVER_WIDTH = 90; // Kích thước khi hover tối đa
const DISTANCE_LIMIT = 200; // Vùng ảnh hưởng rộng hơn để mượt hơn

function DockIcon({
	mouseX,
	iconLight,
	iconDark,
	name,
}: {
	mouseX: MotionValue;
	iconLight: string;
	iconDark?: string;
	name: string;
}) {
	const ref = useRef<HTMLDivElement>(null);

	// Tính khoảng cách chuột
	const distance = useTransform(mouseX, (val) => {
		const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
		return val - bounds.x - bounds.width / 2;
	});

	// Biến đổi kích thước icon
	const widthSync = useTransform(
		distance,
		[-DISTANCE_LIMIT, 0, DISTANCE_LIMIT],
		[BASE_WIDTH, HOVER_WIDTH, BASE_WIDTH],
	);

	// Thêm độ nảy vật lý (Spring)
	const width = useSpring(widthSync, {
		mass: 0.1,
		stiffness: 150,
		damping: 12,
	});

	return (
		<motion.div
			ref={ref}
			style={{ width }}
			className="aspect-square cursor-pointer rounded-xl flex items-end justify-center relative group"
		>
			{/* Tooltip tên ứng dụng (Hiện lên khi hover) */}
			<div
				className={cn(
					"absolute -top-6 left-1/2 -translate-x-1/2",
					"px-3 py-1 bg-neutral-50/80 dark:bg-neutral-800/80 text-xs rounded-md backdrop-blur-2xl",
					"opacity-0 group-hover:opacity-100 transition-opacity duration-200",
					"pointer-events-none shadow-xs whitespace-nowrap z-50",
				)}
			>
				{name}
			</div>

			{/* Icon Image */}
			<img
				src={iconLight}
				alt={name}
				className={cn(
					iconDark && "dark:hidden",
					"size-full object-cover drop-shadow-lg hover:brightness-110 transition-all",
				)}
				draggable={false}
			/>
			{iconDark && (
				<img
					src={iconDark}
					alt={name}
					className="hidden dark:block size-full object-cover drop-shadow-lg hover:brightness-110 transition-all"
					draggable={false}
				/>
			)}
		</motion.div>
	);
}

export default function Dock({ className }: { className?: string }) {
	const mouseX = useMotionValue(Infinity);

	return (
		<motion.div
			onMouseMove={(e) => mouseX.set(e.pageX)}
			onMouseLeave={() => mouseX.set(Infinity)}
			className={cn(
				"mx-auto flex h-17 items-end rounded-3xl bg-white/20 dark:bg-stone-900/40 px-3 pb-2",
				"backdrop-blur-xs border border-white/20 shadow-2xl",
				"inset-shadow-xs inset-shadow-white/50",
				className,
			)}
		>
			{sampleApps.map((app, index) => (
				<DockIcon
					// Dùng index làm key vì dữ liệu mẫu có thể trùng ID
					key={`${app.id}-${index}`}
					mouseX={mouseX}
					iconLight={app.iconLight}
					iconDark={app.iconDark}
					name={app.name}
				/>
			))}
		</motion.div>
	);
}
