import { cn } from "tailwind-variants";
import SpotlightCard from "./SpotlightCard";

/**
 * Mặt thẻ nhám mờ (matte), không có lớp bóng.
 *
 * Chất "nhám" đến từ ba thứ, không thứ nào chạy theo con trỏ: nền tối chỉ chênh
 * sáng rất nhẹ, lưới chấm bi dập nổi, và một lớp sáng tán xạ mờ ở góc trên-trái.
 * Bản trước có hai vệt sheen (một quầng bám chuột, một dải loé quét ngang) — với
 * mặt nhám thì đó là ánh phản chiếu bóng, nên đã bỏ hẳn.
 */
const FACE = cn(
	"absolute inset-0 overflow-hidden rounded-lg",
	"bg-[linear-gradient(150deg,#26262c_0%,#17171b_45%,#0e0e12_100%)]",
	"ring-1 ring-white/10",
);

/** Chấm bi đậm ở góc trên-phải rồi mờ dần về phía dưới-trái, như thẻ tham chiếu. */
const DOTS_MASK =
	"radial-gradient(125% 140% at 100% 0%, #000 0%, rgba(0,0,0,0.62) 45%, rgba(0,0,0,0.26) 82%, rgba(0,0,0,0.14) 100%)";

export default function MembershipCard({ className }: { className?: string }) {
	return (
		<SpotlightCard
			className={className}
			showSpotlight={false}
			lift={0}
			surfaceClassName="border-transparent bg-transparent"
			contentClassName="flex flex-col items-center justify-center gap-4"
		>
			<div className="@container relative block aspect-[1.586] w-full rounded drop-shadow-xl">
				<CardFront />
			</div>
		</SpotlightCard>
	);
}

function CardFront() {
	return (
		<div
			className={cn(
				FACE,
				"flex flex-col justify-between p-4",
				"text-stone-300 text-left leading-none tracking-tighter",
			)}
		>
			{/* Lưới chấm bi: dùng inline style vì mask-image kèm biến thiên theo vị trí. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0"
				style={{
					backgroundImage:
						"radial-gradient(circle, rgba(255,255,255,0.26) 0.65px, transparent 0.8px)",
					backgroundSize: "4px 4px",
					maskImage: DOTS_MASK,
					WebkitMaskImage: DOTS_MASK,
				}}
			/>

			{/* Sáng tán xạ, đứng yên — không bám con trỏ như sheen cũ. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_-10%,rgba(255,255,255,0.07),transparent_60%)]"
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
