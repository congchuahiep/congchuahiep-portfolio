import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import type {
	EmblaCarouselType,
	EmblaOptionsType,
	EmblaPluginType,
} from "embla-carousel";
import useEmblaCarousel from "embla-carousel-react";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import {
	Children,
	type ComponentPropsWithRef,
	type ReactNode,
	useCallback,
	useEffect,
	useState,
} from "react";
import { cn } from "tailwind-variants";
import { button } from "./buttonVariants";

interface CarouselProps {
	/**
	 * Each direct child is rendered as a slide.
	 * */
  children?: ReactNode;

  options?: EmblaOptionsType;

	/**
	 * Embla plugins. Defaults to wheel gestures
	 * (Shift + wheel scrolls the carousel).
	 */
  plugins?: EmblaPluginType[];

	/**
	 * Applied to the scroll viewport (e.g. layout/gutter classes).
	 * */
  className?: string;

	/**
	 * Applied to every slide wrapper.
	 * */
	slideClassName?: string;
}

const defaultPlugins = [WheelGesturesPlugin()];

export default function Carousel({
	children,
	options,
	plugins = defaultPlugins,
	className,
	slideClassName,
}: CarouselProps) {
	const [emblaRef, emblaApi] = useEmblaCarousel(options, plugins);

	const {
		prevBtnDisabled,
		nextBtnDisabled,
		onPrevButtonClick,
		onNextButtonClick,
	} = usePrevNextButtons(emblaApi);

	return (
		<div className="m-auto relative group/carousel">
			<div className={cn("overflow-hidden", className)} ref={emblaRef}>
				<div className="flex touch-pan-y touch-pinch-zoom gap-2">
					{Children.map(children, (child) => (
						<div className={cn("shrink-0", slideClassName)}>{child}</div>
					))}
				</div>
			</div>

			<div
				className={cn(
          "absolute right-4 bottom-2",
					"lg:top-1/2 lg:-translate-y-1/2",
					"flex justify-end items-center gap-2 mt-2",
					"group-hover/carousel:opacity-100 lg:opacity-0",
					"transition-opacity duration-300",
				)}
			>
				<PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
				<NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
			</div>
		</div>
	);
}

type UsePrevNextButtonsType = {
	prevBtnDisabled: boolean;
	nextBtnDisabled: boolean;
	onPrevButtonClick: () => void;
	onNextButtonClick: () => void;
};

export const usePrevNextButtons = (
	emblaApi: EmblaCarouselType | undefined,
): UsePrevNextButtonsType => {
	const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
	const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

	const onPrevButtonClick = useCallback(() => {
		if (!emblaApi) return;
		emblaApi.scrollPrev();
	}, [emblaApi]);

	const onNextButtonClick = useCallback(() => {
		if (!emblaApi) return;
		emblaApi.scrollNext();
	}, [emblaApi]);

	const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
		setPrevBtnDisabled(!emblaApi.canScrollPrev());
		setNextBtnDisabled(!emblaApi.canScrollNext());
	}, []);

	useEffect(() => {
		if (!emblaApi) return;

		onSelect(emblaApi);
		emblaApi.on("reInit", onSelect).on("select", onSelect);
	}, [emblaApi, onSelect]);

	return {
		prevBtnDisabled,
		nextBtnDisabled,
		onPrevButtonClick,
		onNextButtonClick,
	};
};

const PrevButton = (props: ComponentPropsWithRef<"button">) => {
	const { children, disabled, ...restProps } = props;

	return (
		<button
			aria-disabled={disabled}
			className={button({
				variant: "primary",
				disabled,
				className: [
					"size-12 shadow",
					disabled && "scale-80 pointer-events-auto",
				],
			})}
			data-cuelume-select
			disabled={disabled}
			type="button"
			{...restProps}
		>
			<ChevronLeftIcon className="size-5 stroke-2" />
			{children}
		</button>
	);
};

const NextButton = (props: ComponentPropsWithRef<"button">) => {
	const { children, disabled, ...restProps } = props;

	return (
		<button
			aria-disabled={disabled}
			className={button({
				variant: "primary",
				disabled,
				className: [
					"size-12 shadow",
					disabled && "scale-80 pointer-events-auto",
				],
			})}
			data-cuelume-select
			disabled={disabled}
			type="button"
			{...restProps}
		>
			<ChevronRightIcon className="size-5 stroke-2" />
			{children}
		</button>
	);
};
