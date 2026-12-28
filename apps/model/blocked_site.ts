const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const PORT_SUFFIX_PATTERN = /^[0-9]+(?:$|[/?#])/;

export function stripScheme(url: string): string {
  return url.replace(SCHEME_PATTERN, "");
}

/**
 * Blocked sites
 *
 * @property {string} url Beginning of blocked URL(without scheme).
 * @property {"soft"|"hard"} block_type
 */
class BlockedSite {
  public url: string;

  public block_type: string;

  constructor(url: string, blockType: string) {
    this.url = url;
    this.block_type = blockType;
  }

  public contains(url: string): boolean {
    const ruleUrl = stripScheme(this.url);
    const targetUrl = stripScheme(url);

    if (ruleUrl.length === 0 || !targetUrl.startsWith(ruleUrl)) {
      return false;
    }

    if (targetUrl.length === ruleUrl.length) {
      return true;
    }

    if (ruleUrl.includes("#")) {
      return false;
    }

    const nextChar = targetUrl[ruleUrl.length];

    const queryIndex = ruleUrl.indexOf("?");
    if (queryIndex !== -1) {
      if (queryIndex === ruleUrl.length - 1 || ruleUrl.endsWith("&")) {
        return true;
      }

      return nextChar === "&" || nextChar === "#";
    }

    if (ruleUrl.endsWith("/")) {
      return true;
    }

    if (nextChar === "/" || nextChar === "?" || nextChar === "#") {
      return true;
    }

    // Allow a valid numeric port when the blocked URL is a host without a path or port.
    if (
      !ruleUrl.includes("/") &&
      (!ruleUrl.includes(":") || ruleUrl.endsWith("]")) &&
      nextChar === ":"
    ) {
      return PORT_SUFFIX_PATTERN.test(targetUrl.slice(ruleUrl.length + 1));
    }

    return false;
  }

  public equals(url: string): boolean {
    return url === this.url;
  }

  public matchesExactly(url: string): boolean {
    return stripScheme(this.url) === stripScheme(url);
  }

  /**
   *
   * @param {BlockedSite} site
   */
  public strongerThan(site: BlockedSite): boolean {
    const thisLength = stripScheme(this.url).length;
    const otherLength = stripScheme(site.url).length;
    if (thisLength !== otherLength) {
      return thisLength > otherLength;
    }

    return this.block_type === "hard" && site.block_type !== "hard";
  }

  getUrl(): string {
    return this.url;
  }

  /**
   *
   * @return {string} block type(soft / hard)
   */
  public getState(): string {
    return this.block_type;
  }
}

export default BlockedSite;
