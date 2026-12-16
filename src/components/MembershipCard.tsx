import { motion, useMotionTemplate, useTransform } from "motion/react";
import { useId } from "react";
import { cn } from "tailwind-variants";
import SpotlightCard, { type SpotlightPointer } from "./SpotlightCard";

/**
 * Mặt thẻ nhám mờ (matte), không có lớp bóng.
 *
 * Chất "nhám" đến từ: nền tối chênh sáng rất nhẹ, hạt grain phủ khắp mặt, đường
 * đồng mức chìm dần vào bốn góc, và một vệt sáng diffuse bám con trỏ.
 */
const FACE = cn(
	"absolute inset-0 overflow-hidden rounded-lg",
	"bg-[linear-gradient(150deg,#1e1e23_0%,#121216_45%,#0a0a0d_100%)]",
	"ring-1 ring-white/10",
);

/**
 * Hạt nhám (grain): nhiễu xám sinh bằng SVG, phủ mờ một lớp. Đây mới là thứ mắt
 * đọc ra "nhám mờ" — không có nó thì bề mặt chỉ là một cái gradient trơn.
 */
const GRAIN =
	"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function MembershipCard({ className }: { className?: string }) {
	return (
		<div
			className={cn(
				"flex h-full w-full items-center justify-center",
				className,
			)}
		>
			{/*
			  Ô aspect-[1.586] nằm trên CHÍNH SpotlightCard chứ không phải trên một thẻ
			  con: bề mặt của nó mới đúng bằng kích thước thẻ. Trước đây bề mặt phủ cả
			  ô bento (253×352) nên thẻ bị biến dạng 3D sai theo ô đó.
			*/}
			<SpotlightCard
				className="aspect-[1.586] w-full rounded drop-shadow-xl"
				// Không dùng lớp spotlight của SpotlightCard: nó là sibling của nội dung
				// nên khi `lift` dịch nội dung đi vài px, vệt sáng đứng yên → lệch nhau.
				// Tự vẽ vệt sáng BÊN TRONG mặt thẻ để nó luôn biến dạng cùng thẻ.
				showSpotlight={false}
				lift={0}
				surfaceClassName="rounded-lg border-transparent bg-transparent"
				contentClassName="h-full"
			>
				{({ x, y }) => <CardFront x={x} y={y} />}
			</SpotlightCard>
		</div>
	);
}

function CardFront({ x, y }: SpotlightPointer) {
	const xPercent = useTransform(x, [0, 1], [0, 100]);
	const yPercent = useTransform(y, [0, 1], [0, 100]);
	/*
	 * Vệt sáng matte bám con trỏ, vẽ NGAY TRONG mặt thẻ (trên lớp đồng mức/grain,
	 * dưới chữ). Vì cùng một cây DOM với mặt thẻ nên nó nghiêng/theo phối cảnh y
	 * hệt thẻ — không còn chuyện lệch z hay bị cắt ngang.
	 */
	const light = useMotionTemplate`radial-gradient(230px circle at ${xPercent}% ${yPercent}%, rgba(255,255,255,0.1), transparent 70%)`;

	return (
		<div
			className={cn(
				FACE,
				"flex flex-col justify-between p-4",
				"text-stone-300 text-left leading-none tracking-tighter",
			)}
		>
			<Contour />

			<div
				aria-hidden="true"
				// `overlay` trên nền gần như đen gần như không đổi màu (công thức overlay
				// nhân đôi nền tối), nên hạt vô hình. `screen` mới cộng thẳng nhiễu sáng lên.
				className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-screen"
				style={{ backgroundImage: GRAIN, backgroundSize: "120px 120px" }}
			/>

			{/* Sáng tán xạ, đứng yên — không bám con trỏ như sheen cũ. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_-10%,rgba(255,255,255,0.07),transparent_60%)]"
			/>

			{/*
			  Vệt sáng bám con trỏ, nằm trong cùng hệ toạ độ với mặt thẻ. Luôn hiện —
			  không hover thì con trỏ đứng ở (0.5, 0.5) nên nó nằm giữa thẻ.
			*/}
			<motion.div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0"
				style={{ background: light }}
			/>

			<div className="relative space-y-px">
				<p className="text-tinier text-stone-400 font-light">CARD HOLDER</p>
				<p className="font-medium">Hiep Tran</p>
			</div>

			<div className="relative mt-2">
				<Chip />
			</div>

			<div className="relative mt-auto space-y-px">
				<p className="text-tinier text-stone-400 font-light">CARD NUMBER</p>
				<p className="font-mono tracking-[-0.1rem] space-x-1">
					<span>****</span>
					<span>****</span>
					<span>****</span>
					<span>1804</span>
				</p>
			</div>
		</div>
	);
}

/**
 * Đường đồng mức: các vòng tròn đồng tâm bị bẻ cong nhẹ bằng `feDisplacementMap`
 * để ra những đường cong lệch tâm như bản đồ địa hình. Mask radial đặt giữa thẻ:
 * rõ ở giữa rồi mờ dần ra cả bốn góc nên chữ ở góc trên-trái và góc dưới-phải
 * luôn đọc sạch.
 */
function Contour() {
	const filterId = `contour-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
	const mask =
		"radial-gradient(72% 95% at 50% 52%, #000 0%, rgba(0,0,0,0.55) 40%, transparent 78%)";

	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 253 160"
			preserveAspectRatio="none"
			className="pointer-events-none absolute inset-0 size-full"
			style={{ maskImage: mask, WebkitMaskImage: mask }}
		>
			<defs>
				<filter id={filterId}>
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.012 0.02"
						numOctaves="2"
						seed="11"
						result="noise"
					/>
					<feDisplacementMap
						in="SourceGraphic"
						in2="noise"
						scale="42"
						xChannelSelector="R"
						yChannelSelector="G"
					/>
				</filter>
			</defs>
			<g
				filter={`url(#${filterId})`}
				fill="none"
				stroke="#404040"
				strokeWidth="1"
			>
				{Array.from({ length: 14 }, (_, index) => (
					<circle key={index} cx="150" cy="80" r={10 + index * 10} />
				))}
			</g>
		</svg>
	);
}

function Chip() {
	return (
		<div
			aria-hidden="true"
			className="relative h-6 w-8 shrink-0 overflow-hidden rounded-sm border border-neutral-400 bg-neutral-100"
		>
			<span className="absolute inset-x-0 top-1/3 h-px bg-neutral-400" />
			<span className="absolute inset-x-0 top-2/3 h-px bg-neutral-400" />
			<span className="absolute inset-y-0 left-1/3 w-px bg-neutral-400" />
			<span className="absolute inset-y-0 left-2/3 w-px bg-neutral-400" />
		</div>
	);
}
