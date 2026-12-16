/**
 * Kho tri thức của trợ lý ảo — nạp từ các file Markdown trong
 * `src/contents/knowledge/`.
 *
 * Mỗi file là một chủ đề, đầu file có frontmatter:
 *
 *   ---
 *   title: WinGlide
 *   keys: winglide, windows, virtual desktop, rust
 *   ---
 *
 *   Đoạn mở đầu (câu trả lời ngắn) ...
 *
 *   ## Kỹ thuật
 *   Chi tiết thêm ...
 *
 * Mỗi tiêu đề `##` cắt thành một "chunk" riêng để phần chi tiết chỉ được nạp
 * khi thật sự khớp câu hỏi. `buildContext` chấm điểm các chunk theo từ khoá rồi
 * chọn ra vài chunk khớp nhất — không cần embedding, không gọi mạng, kết quả
 * tất định.
 *
 * File này chỉ được import ở server (`src/pages/api/assistant.ts`), nên toàn bộ
 * chữ trong các file .md nằm trong bundle server, KHÔNG xuống trình duyệt.
 */
export interface KnowledgeChunk {
	doc: string;
	heading?: string;
	keys: string[];
	text: string;
}

const RAW_DOCS = import.meta.glob("../contents/knowledge/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
}) as Record<string, string>;

function parseDoc(raw: string): {
	title: string;
	keys: string[];
	body: string;
} {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
	if (!match) return { title: "", keys: [], body: raw.trim() };

	const meta = match[1] ?? "";
	let title = "";
	let keys: string[] = [];

	for (const line of meta.split(/\r?\n/)) {
		const sep = line.indexOf(":");
		if (sep < 0) continue;

		const name = line.slice(0, sep).trim().toLowerCase();
		const value = line.slice(sep + 1).trim();

		if (name === "title") title = value;
		if (name === "keys") {
			keys = value
				.split(",")
				.map((key) => key.trim())
				.filter(Boolean);
		}
	}

	return { title, keys, body: raw.slice(match[0].length).trim() };
}

function chunkDoc(raw: string): KnowledgeChunk[] {
	const { title, keys, body } = parseDoc(raw);
	const chunks: KnowledgeChunk[] = [];

	const parts = body.split(/\r?\n##\s+/);
	const intro = parts.shift()?.trim() ?? "";
	if (intro) chunks.push({ doc: title, keys, text: intro });

	for (const part of parts) {
		const lines = part.split(/\r?\n/);
		const heading = lines.shift()?.trim();
		const text = lines.join("\n").trim();
		if (heading || text) chunks.push({ doc: title, heading, keys, text });
	}

	return chunks;
}

const CHUNKS: KnowledgeChunk[] = Object.values(RAW_DOCS).flatMap(chunkDoc);

const STOPWORDS = new Set([
	"la",
	"gi",
	"cua",
	"va",
	"co",
	"the",
	"nao",
	"cho",
	"toi",
	"ban",
	"minh",
	"mot",
	"nhung",
	"hay",
	"thi",
	"ma",
	"de",
	"trong",
	"ngoai",
	"tren",
	"duoi",
	"ve",
	"hoi",
	"biet",
	"muon",
	"xem",
	"o",
	"a",
	"khong",
	"duoc",
	"cai",
	"nhu",
	"sao",
	"lam",
	"nay",
	"lien",
	"quan",
	"ai",
	"giup",
	"nhieu",
	"khi",
]);

/** Bỏ dấu tiếng Việt + hạ chữ thường, để "Dự án" khớp với "du an". */
export function normalize(text: string): string {
	return text
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d");
}

function tokenize(text: string): string[] {
	return normalize(text)
		.split(/[^a-z0-9]+/)
		.filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

function chunkTokens(chunk: KnowledgeChunk): Set<string> {
	return new Set(
		tokenize(
			[chunk.doc, chunk.heading ?? "", ...chunk.keys, chunk.text].join(" "),
		),
	);
}

function scoreChunk(
	chunk: KnowledgeChunk,
	tokens: Set<string>,
	df: Map<string, number>,
	normalizedQuery: string,
	queryTokens: string[],
): number {
	let score = 0;

	// Cụm từ khoá xuất hiện nguyên văn trong câu hỏi: tín hiệu mạnh nhất.
	for (const key of chunk.keys) {
		const normalizedKey = normalize(key);
		if (normalizedKey.length >= 3 && normalizedQuery.includes(normalizedKey)) {
			score += 5 + normalizedKey.split(" ").length;
		}
	}

	for (const token of queryTokens) {
		if (!tokens.has(token)) continue;

		const shared = df.get(token) ?? 1;
		if (shared === 1) score += 3;
		else if (shared === 2) score += 2;
		else if (shared <= 4) score += 1;
	}

	return score;
}

const CHUNK_TOKENS = CHUNKS.map((chunk) => ({
	chunk,
	tokens: chunkTokens(chunk),
}));

const DF = new Map<string, number>();
for (const { tokens } of CHUNK_TOKENS) {
	for (const token of tokens) DF.set(token, (DF.get(token) ?? 0) + 1);
}

/**
 * Chọn ra các chunk khớp nhất và ghép thành khối ngữ cảnh để chèn vào system prompt.
 * `section` (tiêu đề khu vực người xem đang đứng) được ưu tiên lên đầu.
 */
export function buildContext(
	query: string,
	options: { limit?: number; section?: string } = {},
): string {
	const { limit = 3, section } = options;
	const normalizedQuery = normalize(query);
	const queryTokens = [...new Set(tokenize(query))];

	const ranked = CHUNK_TOKENS.map(({ chunk, tokens }) => ({
		chunk,
		score: scoreChunk(chunk, tokens, DF, normalizedQuery, queryTokens),
	})).sort((a, b) => b.score - a.score);

	const chosen: KnowledgeChunk[] = [];

	if (section) {
		const normalizedSection = normalize(section);
		const match = CHUNKS.find(
			(chunk) =>
				normalize(chunk.doc).includes(normalizedSection) ||
				normalizedSection.includes(normalize(chunk.doc)) ||
				(chunk.heading !== undefined &&
					normalize(chunk.heading) === normalizedSection),
		);
		if (match) chosen.push(match);
	}

	for (const { chunk, score } of ranked) {
		if (chosen.length >= limit) break;
		if (score < 5) break;
		if (!chosen.includes(chunk)) chosen.push(chunk);
	}

	if (chosen.length === 0) return "";

	const blocks = chosen.map((chunk) =>
		[
			`### ${chunk.doc}${chunk.heading ? ` — ${chunk.heading}` : ""}`,
			chunk.text,
		]
			.filter(Boolean)
			.join("\n"),
	);

	return `Ngữ cảnh liên quan (chỉ dùng khi khớp câu hỏi):\n\n${blocks.join("\n\n")}`;
}

/** Danh sách chủ đề — dùng khi không có gì khớp để trợ lý biết mình có thể nói gì. */
export function topicList(): string {
	return [...new Set(CHUNKS.map((chunk) => chunk.doc))].join(", ");
}
