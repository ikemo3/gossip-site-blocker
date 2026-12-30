import { Logger } from "../libs/logger";
import { KeywordType } from "../storage/enums";

// Fold width variants without expanding unrelated symbols such as "…" into "...".
function normalizeLiteral(text: string): string {
  return text
    .replace(/[\u3000\uFF01-\uFFEF]+/gu, (part) => part.normalize("NFKC"))
    .normalize("NFC");
}

export function containsInTitle(
  keywordType: KeywordType,
  keyword: string,
  title: string,
) {
  if (keywordType === KeywordType.REGEXP) {
    return matchesByRegExp(title, keyword);
  }

  return normalizeLiteral(title).includes(normalizeLiteral(keyword));
}

export function containsInTitleOrContents(
  keywordType: KeywordType,
  keyword: string,
  title: string,
  contents: string,
) {
  if (keywordType === KeywordType.REGEXP) {
    if (matchesByRegExp(title, keyword)) {
      return true;
    }

    return matchesByRegExp(contents, keyword);
  }

  const normalizedKeyword = normalizeLiteral(keyword);
  return (
    normalizeLiteral(title).includes(normalizedKeyword) ||
    normalizeLiteral(contents).includes(normalizedKeyword)
  );
}

export function matchesByRegExp(contents: string, keyword: string): boolean {
  try {
    const regexp = new RegExp(keyword);
    return regexp.test(contents);
  } catch (_e) {
    Logger.log(`Invalid regexp: ${keyword}`);
    return false;
  }
}
