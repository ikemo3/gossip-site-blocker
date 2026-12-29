const PORT_SUFFIX_PATTERN = /^[0-9]+(?:$|[/?#])/;

/**
 * Blocked sites
 *
 * @property {string} url Beginning of blocked URL (without scheme, to cover both http and https).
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
    const ruleUrl = this.url;

    if (ruleUrl.length === 0 || !url.startsWith(ruleUrl)) {
      return false;
    }

    if (url.length === ruleUrl.length) {
      return true;
    }

    if (ruleUrl.includes("#")) {
      return false;
    }

    const nextChar = url[ruleUrl.length];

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
      return PORT_SUFFIX_PATTERN.test(url.slice(ruleUrl.length + 1));
    }

    return false;
  }

  public equals(url: string): boolean {
    return url === this.url;
  }

  /**
   *
   * @param {BlockedSite} site
   */
  public strongerThan(site: BlockedSite): boolean {
    return this.url.length > site.url.length;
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
