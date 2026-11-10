function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(text: string) {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>");
}

/**
 * Minimal, dependency-free markdown renderer covering the subset our agents
 * produce: headings, bold/code inline, bullet + numbered lists, paragraphs.
 * Input is HTML-escaped first so this stays safe to render.
 */
export function renderLiteMarkdown(raw: string): string {
  const escaped = escapeHtml(raw);
  const lines = escaped.split(/\r?\n/);
  const html: string[] = [];
  let listBuffer: string[] = [];
  let listType: "ul" | "ol" | null = null;

  function flushList() {
    if (listBuffer.length > 0 && listType) {
      html.push(`<${listType} class="list">${listBuffer.map((li) => `<li>${inline(li)}</li>`).join("")}</${listType}>`);
    }
    listBuffer = [];
    listType = null;
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      continue;
    }
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    const numberedMatch = trimmed.match(/^\d+\.\s+(.*)$/);

    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      html.push(`<h${level + 2} class="heading">${inline(headingMatch[2])}</h${level + 2}>`);
    } else if (bulletMatch) {
      if (listType !== "ul") flushList();
      listType = "ul";
      listBuffer.push(bulletMatch[1]);
    } else if (numberedMatch) {
      if (listType !== "ol") flushList();
      listType = "ol";
      listBuffer.push(numberedMatch[1]);
    } else {
      flushList();
      html.push(`<p class="paragraph">${inline(trimmed)}</p>`);
    }
  }
  flushList();

  return html.join("");
}
