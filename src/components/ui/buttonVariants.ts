import { tv, type VariantProps } from "tailwind-variants";

export const button = tv({
	base: [
		"relative group flex items-center justify-center gap-2 overflow-hidden",
		"cursor-pointer py-1 px-3 rounded-full border text-sm",
		"select-none transition-[scale,background-color,filter] duration-150 ease-out",
		"active:scale-[0.97]",
		"bg-linear-to-b from-[color-mix(in_oklab,var(--button-bg)70%,white)] to-(--button-bg)",
		"border-(--button-bg) text-(--button-color)",
		"hover:brightness-97",
		"shadow-[inset_0_0_2px_0.5px_var(--button-border)]",
	],
	variants: {
		variant: {
			default:
				"[--button-bg:var(--muted)] [--button-color:var(--muted-foreground)] [--button-border:var(--color-neutral-50)]",
			primary:
				"[--button-bg:var(--color-primary)] [--button-color:var(--primary-foreground)] [--button-border:var(--color-neutral-200)]",
			outline:
				"bg-neutral-50 dark:bg-stone-800 border-neutral-300 dark:border-neutral-600",
			ghost: "bg-transparent border-transparent",
		},
		size: {
			default: "",
			icon: "py-1 px-1",
		},
		disabled: {
			true: "cursor-not-allowed opacity-50 pointer-events-none",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "default",
		disabled: false,
	},
});

export type ButtonVariants = VariantProps<typeof button>;
