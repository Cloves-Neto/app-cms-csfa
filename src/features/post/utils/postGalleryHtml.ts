export interface EventGalleryItem {
  id: string;
  url: string;
  caption: string;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Extrai imagens de uma coleção `<div class="post-gallery">` no HTML do artigo.
 */
export function extractEventGallery(html: string): EventGalleryItem[] {
  if (!html || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return [];
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  const figures = Array.from(doc.querySelectorAll(".post-gallery figure"));
  const items: EventGalleryItem[] = [];

  figures.forEach((figure, index) => {
    const img = figure.querySelector("img");
    const url = img?.getAttribute("src")?.trim();
    if (!url) return;
    const caption =
      figure.querySelector("figcaption")?.textContent?.trim() ||
      img?.getAttribute("alt")?.trim() ||
      "";
    items.push({
      id: `gallery-${index}-${url.slice(-10)}`,
      url,
      caption,
    });
  });

  return items;
}

/**
 * Remove o bloco `<div class="post-gallery">...</div>` do HTML do artigo para edição limpa.
 */
export function stripEventGallery(html: string): string {
  if (!html || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return html;
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll(".post-gallery").forEach((el) => el.remove());
  return doc.body.innerHTML.trim();
}

/**
 * Injeta ou atualiza `<div class="post-gallery">` no final do HTML do artigo.
 */
export function mergeEventGalleryIntoHtml(html: string, items: EventGalleryItem[]): string {
  const cleanBody = stripEventGallery(html);
  if (items.length === 0) return cleanBody;

  const figuresHtml = items
    .map((item) => {
      const safeUrl = escapeHtmlAttr(item.url.trim());
      const safeCaption = escapeHtmlText(item.caption.trim() || "Registro do evento CSFA");
      const safeAlt = escapeHtmlAttr(item.caption.trim() || "Foto do evento CSFA");
      return `  <figure>\n    <img src="${safeUrl}" alt="${safeAlt}" />\n    <figcaption>${safeCaption}</figcaption>\n  </figure>`;
    })
    .join("\n");

  const galleryBlock = `<div class="post-gallery">\n${figuresHtml}\n</div>`;
  return cleanBody ? `${cleanBody}\n\n${galleryBlock}` : galleryBlock;
}
