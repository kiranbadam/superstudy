export type CitationType = "website" | "book" | "journal" | "video";

export interface Author {
  firstName: string;
  lastName: string;
}

export interface CitationData {
  type: CitationType;
  title: string;
  authors: Author[];
  publisher?: string;
  publishDate?: string;
  url?: string;
  accessDate?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  edition?: string;
  city?: string;
  containerTitle?: string;
}

function formatAuthors(authors: Author[]): string {
  if (authors.length === 0) return "";

  if (authors.length === 1) {
    const a = authors[0];
    return `${a.lastName}, ${a.firstName}`;
  }

  if (authors.length === 2) {
    return `${authors[0].lastName}, ${authors[0].firstName}, and ${authors[1].firstName} ${authors[1].lastName}`;
  }

  return `${authors[0].lastName}, ${authors[0].firstName}, et al`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "long" });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatMla(data: CitationData): string {
  const parts: string[] = [];

  // Authors
  const authorStr = formatAuthors(data.authors);
  if (authorStr) {
    parts.push(authorStr + ".");
  }

  // Title (in quotes for articles/web pages, italicized for books)
  if (data.type === "book") {
    parts.push(`*${data.title}*.`);
  } else {
    parts.push(`"${data.title}."`);
  }

  switch (data.type) {
    case "website":
      if (data.containerTitle) {
        parts.push(`*${data.containerTitle}*,`);
      }
      if (data.publisher) {
        parts.push(`${data.publisher},`);
      }
      if (data.publishDate) {
        parts.push(`${formatDate(data.publishDate)},`);
      }
      if (data.url) {
        parts.push(`${data.url}.`);
      }
      if (data.accessDate) {
        parts.push(`Accessed ${formatDate(data.accessDate)}.`);
      }
      break;

    case "book":
      if (data.edition) {
        parts.push(`${data.edition} ed.,`);
      }
      if (data.publisher) {
        parts.push(`${data.publisher},`);
      }
      if (data.publishDate) {
        const year = new Date(data.publishDate).getFullYear();
        parts.push(`${isNaN(year) ? data.publishDate : year}.`);
      }
      break;

    case "journal":
      if (data.containerTitle) {
        parts.push(`*${data.containerTitle}*,`);
      }
      if (data.volume) {
        let volStr = `vol. ${data.volume}`;
        if (data.issue) {
          volStr += `, no. ${data.issue}`;
        }
        parts.push(volStr + ",");
      }
      if (data.publishDate) {
        const year = new Date(data.publishDate).getFullYear();
        parts.push(`${isNaN(year) ? data.publishDate : year},`);
      }
      if (data.pages) {
        parts.push(`pp. ${data.pages}.`);
      }
      if (data.url) {
        parts.push(`${data.url}.`);
      }
      break;

    case "video":
      if (data.containerTitle) {
        parts.push(`*${data.containerTitle}*,`);
      }
      if (data.publishDate) {
        parts.push(`${formatDate(data.publishDate)},`);
      }
      if (data.url) {
        parts.push(`${data.url}.`);
      }
      break;
  }

  return parts.join(" ").replace(/\s+/g, " ").replace(/,\./g, ".").replace(/\.\./g, ".").trim();
}
