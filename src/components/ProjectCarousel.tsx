import { cn } from "tailwind-variants";
import Carousel from "./ui/Carousel";

export interface CarouselItem {
	type: "image" | "video";
	src: string;
}

interface Props {
	className?: string;
	/** Image/video slides, in order. */
	items?: CarouselItem[];
}

const SLIDE_HEIGHT = "h-70 lg:h-110";
const MEDIA_CLASS = "h-full w-auto max-w-none object-cover select-none";

const placeholders = Array.from({ length: 6 }, (_, index) => index + 1);

export default function ProjectCarousel({ className, items }: Props) {
	const hasItems = Boolean(items?.length);

	return (
		<Carousel
			className={className}
			options={{ dragFree: true }}
			slideClassName={cn("border rounded-lg overflow-hidden", SLIDE_HEIGHT)}
		>
			{hasItems
				? items?.map((item, index) =>
						item.type === "video" ? (
							<video
								key={`${item.src}-${index}`}
								src={item.src}
								className={MEDIA_CLASS}
								preload="metadata"
								muted
								loop
								playsInline
								autoPlay
							/>
						) : (
							<img
								key={`${item.src}-${index}`}
								src={item.src}
								alt=""
								className={MEDIA_CLASS}
								draggable={false}
							/>
						),
					)
				: placeholders.map((slide) => (
						<div
							className="h-full min-w-90 flex items-center justify-center"
							key={slide}
						>
							{slide}
						</div>
					))}
		</Carousel>
	);
}
