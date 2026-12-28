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
    if (this.url.length === 0 || !url.startsWith(this.url)) {
      return false;
    }

    if (url.length === this.url.length) {
      return true;
    }

    if (this.url.includes("#")) {
      return false;
    }

    const nextChar = url[this.url.length];

    if (this.url.includes("?")) {
      if (this.url.endsWith("?") || this.url.endsWith("&")) {
        return true;
      }

      return nextChar === "&" || nextChar === "#";
    }

    if (this.url.endsWith("/")) {
      return true;
    }

    if (nextChar === "/" || nextChar === "?" || nextChar === "#") {
      return true;
    }

    // Allow port delimiter when the blocked URL is a host without a path or port.
    if (
      !this.url.includes("/") &&
      (!this.url.includes(":") || this.url.endsWith("]")) &&
      nextChar === ":"
    ) {
      return true;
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
