import { type ReactNode, useCallback, useRef, useState } from "react";
import { cn } from "tailwind-variants";
import { button } from "./ui/buttonVariants";
import Modal from "./ui/Modal";

/**
 * Thông tin liên hệ hiển thị trong dialog.
 * TODO: cập nhật email thật của bạn.
 */
const CONTACT = {
	email: "hello@congchuahiep.dev",
	github: "https://github.com/congchuahiep",
};

function MailIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			className="size-4.5"
			aria-hidden="true"
		>
			<rect x="3" y="5" width="18" height="14" rx="2.5" />
			<path d="m3.5 7.5 8.5 5.5 8.5-5.5" />
		</svg>
	);
}

function GithubIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="currentColor"
			className="size-4.5"
			aria-hidden="true"
		>
			<path d="M12 .5C5.37.5 0 5.78 0 12.29c0 5.2 3.44 9.6 8.2 11.16.6.11.82-.25.82-.56 0-.28-.01-1.02-.02-2-3.34.7-4.04-1.58-4.04-1.58-.55-1.36-1.34-1.72-1.34-1.72-1.1-.73.08-.72.08-.72 1.2.08 1.84 1.22 1.84 1.22 1.07 1.8 2.8 1.28 3.49.98.11-.76.42-1.28.76-1.58-2.67-.29-5.47-1.3-5.47-5.79 0-1.28.47-2.33 1.24-3.15-.13-.29-.54-1.48.12-3.09 0 0 1-.32 3.3 1.2a11.6 11.6 0 0 1 3-.4c1.02 0 2.05.13 3 .4 2.28-1.52 3.29-1.2 3.29-1.2.66 1.61.25 2.8.12 3.09.77.82 1.24 1.87 1.24 3.15 0 4.5-2.8 5.49-5.48 5.78.43.36.81 1.08.81 2.18 0 1.57-.01 2.83-.01 3.22 0 .31.21.68.82.56A12.02 12.02 0 0 0 24 12.29C24 5.78 18.63.5 12 .5Z" />
		</svg>
	);
}

function CloseIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			className="size-4"
			aria-hidden="true"
		>
			<path d="M6 6 18 18M18 6 6 18" />
		</svg>
	);
}

function ContactRow({
	href,
	icon,
	label,
	value,
	external = false,
}: {
	href: string;
	icon: ReactNode;
	label: string;
	value: string;
	external?: boolean;
}) {
	return (
		<a
			href={href}
			{...(external ? { target: "_blank", rel: "noreferrer noopener" } : null)}
			data-cuelume-tap
			className={cn(
				"group flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5",
				"transition-colors hover:bg-neutral-100",
				"dark:border-neutral-700 dark:bg-neutral-800/60 dark:hover:bg-neutral-800",
			)}
		>
			<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-xs dark:bg-neutral-900">
				{icon}
			</span>
			<span className="flex min-w-0 flex-col">
				<span className="text-xs text-muted-foreground">{label}</span>
				<span className="truncate text-sm">{value}</span>
			</span>
		</a>
	);
}

/**
 * Nút "Contact" ở Header: đo chính nó làm gốc FLIP rồi mở `Modal` liên hệ.
 */
export default function ContactButton({ className }: { className?: string }) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const [isOpen, setIsOpen] = useState(false);
	const [origin, setOrigin] = useState<DOMRect | null>(null);

	const handleOpen = useCallback(() => {
		setOrigin(triggerRef.current?.getBoundingClientRect() ?? null);
		setIsOpen(true);
	}, []);

	const handleClose = useCallback(() => setIsOpen(false), []);

	// Chờ animation đóng chạy xong mới xoá origin (khớp cách Dock làm).
	const handleExited = useCallback(() => setOrigin(null), []);

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				data-cuelume-open
				onClick={handleOpen}
				className={button({ variant: "primary", class: className })}
			>
				Contact
			</button>

			<Modal
				isOpen={isOpen}
				isLift
				onClose={handleClose}
				onExited={handleExited}
				origin={origin}
				panelClassName="relative w-full max-w-lg"
			>
				<div className="flex flex-col gap-6">
					<div className="space-y-2 pr-8">
						<h3>Let's work together</h3>

						<p className="font-serif text-sm text-muted-foreground">
							Have a project in mind, or just want to say hi? I'd love to hear
							from you.
						</p>
					</div>

					<div className="flex flex-col gap-2">
						<ContactRow
							href={`mailto:${CONTACT.email}`}
							icon={<MailIcon />}
							label="Email"
							value={CONTACT.email}
						/>
						<ContactRow
							href={CONTACT.github}
							icon={<GithubIcon />}
							label="GitHub"
							value="congchuahiep"
							external
						/>
					</div>
				</div>

				<button
					type="button"
					data-cuelume-close
					onClick={handleClose}
					aria-label="Close dialog"
					className="absolute top-4 right-4 flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
				>
					<CloseIcon />
				</button>
			</Modal>
		</>
	);
}
