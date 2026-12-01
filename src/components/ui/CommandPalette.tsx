import { motion } from "motion/react";
import {
	type KeyboardEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "tailwind-variants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useScrollLock } from "@/hooks/useScrollLock";

interface Action {
	id: string;
	label: string;
	hint: string;
	run: () => void;
}

const EMAIL = "hello@congchuahiep.dev";

const scrollTo = (id: string) => {
	document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

const toggleTheme = () => {
	const root = document.documentElement;
	const next = root.dataset.theme === "dark" ? "light" : "dark";

	root.dataset.theme = next;
	root.classList.toggle("dark", next === "dark");
	localStorage.setItem("theme", next);
};

const ACTIONS: Action[] = [
	{
		id: "top",
		label: "Về đầu trang",
		hint: "Điều hướng",
		run: () => window.scrollTo({ top: 0, behavior: "smooth" }),
	},
	{
		id: "project",
		label: "Dự án mình làm",
		hint: "Điều hướng",
		run: () => scrollTo("project"),
	},
	{
		id: "makers",
		label: "Đồ tự chế",
		hint: "Điều hướng",
		run: () => scrollTo("makers"),
	},
	{ id: "theme", label: "Đổi sáng / tối", hint: "Giao diện", run: toggleTheme },
	{
		id: "copy",
		label: "Copy email",
		hint: EMAIL,
		run: () => {
			navigator.clipboard?.writeText(EMAIL);
		},
	},
	{
		id: "mail",
		label: "Gửi mail liên hệ",
		hint: EMAIL,
		run: () => window.open(`mailto:${EMAIL}`),
	},
];

const isShortcut = (event: globalThis.KeyboardEvent) =>
	(event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

export default function CommandPalette() {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const previousFocus = useRef<HTMLElement | null>(null);
	const prefersReducedMotion = usePrefersReducedMotion();

	useScrollLock(open);

	const results = useMemo(() => {
		const term = query.trim().toLowerCase();
		if (!term) return ACTIONS;

		return ACTIONS.filter((action) =>
			`${action.label} ${action.hint}`.toLowerCase().includes(term),
		);
	}, [query]);

	const close = useCallback(() => {
		setOpen(false);
		setQuery("");
		setActive(0);
		previousFocus.current?.focus();
	}, []);

	const show = useCallback(() => {
		previousFocus.current = document.activeElement as HTMLElement | null;
		setOpen(true);
	}, []);

	useEffect(() => {
		const onKeyDown = (event: globalThis.KeyboardEvent) => {
			if (isShortcut(event)) {
				event.preventDefault();
				if (open) close();
				else show();
			}
		};
		const onOpenEvent = () => show();

		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("palette:open", onOpenEvent);

		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("palette:open", onOpenEvent);
		};
	}, [close, open, show]);

	useEffect(() => {
		if (open) inputRef.current?.focus();
	}, [open]);

	useEffect(() => {
		setActive(0);
	}, []);

	if (!open) return null;

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === "Escape") {
			event.preventDefault();
			close();
			return;
		}

		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			if (results.length === 0) return;
			const step = event.key === "ArrowDown" ? 1 : -1;
			setActive((index) => (index + step + results.length) % results.length);
			return;
		}

		if (event.key === "Enter") {
			event.preventDefault();
			const action = results[active];
			if (!action) return;
			close();
			action.run();
		}
	};

	return (
		<div className="fixed inset-0 z-100 flex items-start justify-center p-4 pt-[15vh]">
			<button
				type="button"
				tabIndex={-1}
				aria-label="Đóng"
				className="absolute inset-0 cursor-default bg-foreground/20 backdrop-blur-sm"
				onClick={close}
			/>

			<motion.div
				role="dialog"
				aria-modal="true"
				aria-label="Command palette"
				initial={
					prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.98 }
				}
				animate={{ opacity: 1, y: 0, scale: 1 }}
				transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
				className="relative w-full max-w-lg overflow-hidden rounded-2xl border bg-background shadow-2xl"
			>
				<div className="flex items-center gap-3 border-b px-4">
					<span className="text-muted-foreground">⌘</span>
					<input
						ref={inputRef}
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Tìm hành động..."
						role="combobox"
						aria-expanded="true"
						aria-controls="palette-list"
						aria-activedescendant={results[active]?.id}
						onKeyDown={onKeyDown}
						className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
					/>
				</div>

				<div
					id="palette-list"
					role="listbox"
					aria-label="Hành động"
					className="max-h-72 overflow-y-auto p-2"
				>
					{results.length === 0 && (
						<div className="px-3 py-6 text-center text-sm text-muted-foreground">
							Không có hành động nào khớp
						</div>
					)}

					{results.map((action, index) => (
						<div key={action.id}>
							<button
								type="button"
								id={action.id}
								role="option"
								aria-selected={index === active}
								onPointerMove={() => setActive(index)}
								onClick={() => {
									close();
									action.run();
								}}
								className={cn(
									"flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm",
									index === active
										? "bg-muted text-foreground"
										: "text-muted-foreground",
								)}
							>
								<span>{action.label}</span>
								<span className="truncate font-mono text-xs opacity-60">
									{action.hint}
								</span>
							</button>
						</div>
					))}
				</div>

				<div className="flex items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground">
					<span>↑↓ chọn</span>
					<span>↵ chạy</span>
					<span>esc đóng</span>
				</div>
			</motion.div>
		</div>
	);
}
