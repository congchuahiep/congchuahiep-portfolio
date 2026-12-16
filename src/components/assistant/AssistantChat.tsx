import { ArrowUpIcon } from "@heroicons/react/24/outline";
import { motion } from "motion/react";
import {
	type FormEvent,
	type Ref,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { cn } from "tailwind-variants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { button } from "../ui/buttonVariants";

interface Message {
	id: number;
	from: "bot" | "me";
	text: string;
}

type Turn = { role: "user" | "assistant"; content: string };

type Status = "idle" | "thinking" | "streaming";

const GREETING =
	"Chào. Mình là trợ lý ảo của Hiệp — trả lời bằng mô hình ngôn ngữ thật, không phải script. Hỏi gì về trang này cũng được.";
const SUGGESTIONS = ["Bạn làm gì?", "Xem dự án", "Liên hệ"];
const FAILED = "Mình đang không trả lời được. Thử lại sau một chút nhé.";
/** Vòng "đã ở đáy" — một dòng, để việc quay lại không bị trượt. */
const BOTTOM_BAND = 24;
/** Mép mờ phải ngắn hơn một dòng chữ, nếu không tin nhắn đầu trông như bị mất. */
const FADE_SIZE = 12;
/** Chiều cao ô nhập: một dòng khi rảnh, cao dần tới trần rồi mới cuộn. */
const AREA_MIN = 44;
const AREA_MAX = 128;

const MASK =
	"linear-gradient(to bottom, transparent 0, black var(--fade-top, 0px), black calc(100% - var(--fade-bottom, 0px)), transparent 100%)";

export default function AssistantChat({
	className,
	inputRef,
}: {
	className?: string;
	/** Cho khung ngoài tự focus ô nhập khi vừa bung ra. */
	inputRef?: Ref<HTMLTextAreaElement>;
}) {
	const prefersReducedMotion = usePrefersReducedMotion();

	const [messages, setMessages] = useState<Message[]>([
		{ id: 0, from: "bot", text: GREETING },
	]);
	const [draft, setDraft] = useState("");
	const [status, setStatus] = useState<Status>("idle");
	const [atEnd, setAtEnd] = useState(true);
	const [missed, setMissed] = useState(0);

	const listRef = useRef<HTMLDivElement>(null);
	const areaRef = useRef<HTMLTextAreaElement | null>(null);
	const nextId = useRef(1);
	const following = useRef(true);
	/** Mã phiên ổn định cho cả cuộc chat — gói Go dùng nó để định tuyến + cache. */
	const sessionRef = useRef("");

	const getSession = () => {
		if (sessionRef.current) return sessionRef.current;

		sessionRef.current =
			typeof crypto !== "undefined" && "randomUUID" in crypto
				? crypto.randomUUID()
				: `s-${Math.random().toString(36).slice(2)}-${Date.now()}`;

		return sessionRef.current;
	};

	// Ô nhập cần ref của chính nó (để đo) mà ref từ khung ngoài (để focus) là một —
	// nên giữ cả hai trên cùng một node.
	const attachArea = useCallback(
		(node: HTMLTextAreaElement | null) => {
			areaRef.current = node;

			if (typeof inputRef === "function") inputRef(node);
			else if (inputRef) inputRef.current = node;
		},
		[inputRef],
	);

	// `<textarea>` không tự cao lên: phải trả về `auto` để `scrollHeight` co lại,
	// rồi đặt đúng chiều cao nội dung, chặn ở trần `AREA_MAX`.
	const fitDraft = useCallback(() => {
		const area = areaRef.current;
		if (!area) return;

		area.style.height = "auto";
		area.style.height = `${Math.min(Math.max(area.scrollHeight, AREA_MIN), AREA_MAX)}px`;
		area.style.overflowY = area.scrollHeight > AREA_MAX ? "auto" : "hidden";
	}, []);

	useLayoutEffect(() => {
		fitDraft();
	}, [draft, fitDraft]);

	const isAtBottom = (element: HTMLElement) =>
		element.scrollHeight - element.scrollTop - element.clientHeight <=
		BOTTOM_BAND;

	// Mép trên/dưới chỉ mờ khi thật sự còn nội dung khuất ở phía đó.
	const updateFade = useCallback(() => {
		const element = listRef.current;
		if (!element) return;

		const top = element.scrollTop > 1 ? FADE_SIZE : 0;
		const bottom =
			element.scrollHeight - element.scrollTop - element.clientHeight > 1
				? FADE_SIZE
				: 0;

		element.style.setProperty("--fade-top", `${top}px`);
		element.style.setProperty("--fade-bottom", `${bottom}px`);

		// Chỉ gắn mask khi thật sự có mép cần mờ. Mask trên một lớp cuộn bắt
		// trình duyệt dựng lại mặt nạ mỗi khung hình — đắt, nhất là khi khung
		// chat đang được animate kích thước.
		const faded = top > 0 || bottom > 0;
		element.style.maskImage = faded ? MASK : "none";
		element.style.webkitMaskImage = faded ? MASK : "none";
	}, []);

	useEffect(() => {
		const element = listRef.current;
		if (!element) return;

		const onScroll = () => {
			const bottom = isAtBottom(element);
			setAtEnd(bottom);
			updateFade();

			// Trở lại trong dải một dòng thì theo tiếp.
			if (bottom) {
				following.current = true;
				setMissed(0);
			}
		};

		// Ý định của người đọc — chỉ những sự kiện này mới chứng minh là có người.
		// Bỏ qua khi danh sách chưa đủ dài để cuộn: lăn chuột ở đó không phải là
		// "rời khỏi đáy", và nếu tính nó thì khung chat sẽ thôi bám đáy mãi mãi.
		const onIntent = () => {
			if (element.scrollHeight - element.clientHeight <= 1) return;

			following.current = false;
		};

		element.addEventListener("scroll", onScroll, { passive: true });
		element.addEventListener("wheel", onIntent, { passive: true });
		element.addEventListener("touchmove", onIntent, { passive: true });
		element.addEventListener("pointerdown", onIntent, { passive: true });
		element.addEventListener("keydown", onIntent);

		updateFade();

		return () => {
			element.removeEventListener("scroll", onScroll);
			element.removeEventListener("wheel", onIntent);
			element.removeEventListener("touchmove", onIntent);
			element.removeEventListener("pointerdown", onIntent);
			element.removeEventListener("keydown", onIntent);
		};
	}, [updateFade]);

	// Mỗi lần nội dung mọc thêm: bám đáy nếu vẫn đang theo, rồi cập nhật mép mờ.
	useLayoutEffect(() => {
		const element = listRef.current;
		if (!element) return;

		if (following.current) element.scrollTop = element.scrollHeight;

		setAtEnd(isAtBottom(element));
		updateFade();
	}, [messages, status, updateFade]);

	const jumpToEnd = () => {
		const element = listRef.current;
		if (!element) return;

		following.current = true;
		element.scrollTop = element.scrollHeight;
		setAtEnd(true);
		setMissed(0);
	};

	/** Báo lỗi nhanh bằng một bong bóng của trợ lý ngay tại chỗ. */
	const fail = () => {
		setMessages((current) => [
			...current,
			{ id: nextId.current++, from: "bot", text: FAILED },
		]);
		if (!following.current) setMissed((value) => value + 1);
		setStatus("idle");
	};

	/**
	 * Hỏi mô hình thật (qua `/api/assistant`) và đọc luồng SSE.
	 *
	 * Lỗi giữa chừng thì hiện một bong bóng báo thất bại — khung chat vẫn sống,
	 * chỉ là báo lỗi thay vì đoán bừa.
	 */
	const askModel = async (history: Turn[]) => {
		setStatus("thinking");

		const id = nextId.current++;
		let started = false;

		try {
			const response = await fetch("/api/assistant", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ session: getSession(), messages: history }),
			});

			if (!response.ok || !response.body) {
				throw new Error(`api ${response.status}`);
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = "";

			while (true) {
				const { value, done } = await reader.read();
				if (done) break;

				buffer += decoder.decode(value, { stream: true });

				let cut = buffer.indexOf("\n");
				while (cut >= 0) {
					const line = buffer.slice(0, cut).trim();
					buffer = buffer.slice(cut + 1);
					cut = buffer.indexOf("\n");

					if (!line.startsWith("data:")) continue;

					const data = line.slice(5).trim();
					if (!data || data === "[DONE]") continue;

					let delta = "";
					try {
						delta = JSON.parse(data)?.choices?.[0]?.delta?.content ?? "";
					} catch {
						continue;
					}

					if (!delta) continue;

					if (!started) {
						started = true;
						setMessages((current) => [
							...current,
							{ id, from: "bot", text: "" },
						]);
						if (!following.current) setMissed((value) => value + 1);
						setStatus("streaming");
					}

					setMessages((current) =>
						current.map((message) =>
							message.id === id
								? { ...message, text: message.text + delta }
								: message,
						),
					);
				}
			}

			if (!started) throw new Error("empty stream");

			setStatus("idle");
		} catch {
			// Đã kịp hiện chữ rồi thì đừng nối thêm lỗi vào giữa câu.
			if (started) {
				setStatus("idle");
				return;
			}

			fail();
		}
	};

	const send = (raw: string) => {
		const text = raw.trim();
		if (!text || status !== "idle") return;

		// Lịch sử gửi lên model: bỏ lời chào mở đầu (id 0), đổi tên vai cho khớp
		// chuẩn OpenAI, rồi thêm câu người dùng vừa gõ.
		const history: Turn[] = messages
			.filter((message) => message.id !== 0)
			.map((message) => ({
				role: message.from === "me" ? "user" : "assistant",
				content: message.text,
			}));

		history.push({ role: "user", content: text });

		setMessages((current) => [
			...current,
			{ id: nextId.current++, from: "me", text },
		]);
		setDraft("");

		void askModel(history);
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		send(draft);
	};

	return (
		<div className={cn("flex h-full min-h-0 flex-col", className)}>
			<div
				ref={listRef}
				role="log"
				aria-live="polite"
				aria-busy={status !== "idle"}
				aria-label="Cuộc trò chuyện với trợ lý ảo"
				// `overscroll-contain`: hết tin nhắn thì dừng, không lôi trang theo.
				className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-2"
			>
				{/*
				  `mt-auto` đẩy nội dung xuống đáy khi còn chỗ trống (Messenger cũng vậy),
				  và tự thành 0 khi nội dung đã tràn — nhờ thế không phải dùng
				`justify-content: flex-end`, thứ làm phần tràn bị cắt mất ở mép trên.
				*/}
				<div className="mt-auto space-y-2">
					{messages.map((message) => (
						<motion.div
							key={message.id}
							initial={
								message.id === 0 || prefersReducedMotion
									? false
									: { opacity: 0, y: 6 }
							}
							animate={{ opacity: 1, y: 0 }}
							transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2 }}
							className={cn(
								"w-fit max-w-[85%] rounded-xl px-2.5 py-1.5 text-[0.78rem] leading-snug text-wrap break-words",
								message.from === "bot"
									? "bg-blue-100 text-stone-800 dark:bg-stone-700/60 dark:text-stone-50"
									: "ml-auto bg-stone-800 text-amber-50 dark:bg-amber-100 dark:text-stone-900",
							)}
						>
							{message.text}
						</motion.div>
					))}

					{status === "thinking" ? (
						<p className="shimmer w-fit text-[0.78rem]">
							Đang tạo câu trả lời…
						</p>
					) : null}
				</div>
			</div>

			{messages.length === 1 && status === "idle" ? (
				<div className="flex shrink-0 flex-wrap gap-1.5 px-3 pb-2">
					{SUGGESTIONS.map((suggestion) => (
						<button
							key={suggestion}
							type="button"
							data-cuelume-select
							onClick={() => send(suggestion)}
							className="cursor-pointer rounded-full border px-2 py-0.5 text-[0.7rem] opacity-70 transition hover:opacity-100"
						>
							{suggestion}
						</button>
					))}
				</div>
			) : null}

			{atEnd ? null : (
				<button
					type="button"
					onClick={jumpToEnd}
					className="absolute bottom-24 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border bg-white/95 px-3 py-1 text-[0.7rem] shadow-sm backdrop-blur-sm dark:bg-stone-800/95"
				>
					{missed > 0 ? "Tin mới bên dưới" : "Xuống cuối"} ↓
				</button>
			)}

			<form onSubmit={handleSubmit} className="p-2">
				{/* Ô nhập và nút gửi cùng một hàng: nút neo đáy nên textarea cao lên vẫn cân. */}
				<div className="flex items-end gap-2 rounded border bg-input p-2">
					<textarea
						ref={attachArea}
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						onKeyDown={(event) => {
							// Enter gửi, Shift+Enter xuống dòng. Bỏ qua lúc IME còn đang gõ
							// (tiếng Việt) — không thì Enter chọn chữ lại thành gửi luôn.
							if (event.key !== "Enter" || event.shiftKey) return;
							if (event.nativeEvent.isComposing) return;

							event.preventDefault();
							send(draft);
						}}
						data-cuelume-type
						placeholder="Hỏi gì đó…"
						aria-label="Nhập câu hỏi cho trợ lý ảo"
						maxLength={600}
						rows={1}
						className="max-h-32 min-h-11 w-full flex-1 resize-none overscroll-contain bg-transparent text-wrap wrap-break-words px-1 py-1 text-sm placeholder:opacity-50"
					/>
					<button
						type="submit"
						data-cuelume-select
						aria-label="Gửi câu hỏi"
						disabled={!draft.trim() || status !== "idle"}
						className={button({
							variant: "primary",
							size: "icon",
							className: "shrink-0",
						})}
					>
						<ArrowUpIcon className="size-3.5 stroke-2" />
					</button>
				</div>
			</form>
		</div>
	);
}
