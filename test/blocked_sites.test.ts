import { describe, expect, it } from "vitest";

import BlockedSite from "../apps/model/blocked_site";
import BlockedSites from "../apps/model/blocked_sites";

describe("BlockedSite.contains", () => {
  describe("path segment boundary (issue #216)", () => {
    const site = new BlockedSite("note.com/ikemo", "soft");

    it("matches exact path and sub-resources at segment boundaries", () => {
      expect(site.contains("note.com/ikemo")).toBe(true);
      expect(site.contains("note.com/ikemo/")).toBe(true);
      expect(site.contains("note.com/ikemo/n/abc")).toBe(true);
      expect(site.contains("note.com/ikemo?foo=1")).toBe(true);
      expect(site.contains("note.com/ikemo#top")).toBe(true);
    });

    it("does not match sibling paths sharing the same prefix", () => {
      expect(site.contains("note.com/ikemo333")).toBe(false);
      expect(site.contains("note.com/ikemo333/n/abc")).toBe(false);
      expect(site.contains("note.com/ikemo-sub")).toBe(false);
      expect(site.contains("note.com/ikemo_2")).toBe(false);
      expect(site.contains("note.com/ikemo.html")).toBe(false);
      expect(site.contains("note.com/ikemo:bar")).toBe(false);
    });
  });

  describe("domain boundary", () => {
    const site = new BlockedSite("example.com", "soft");

    it("matches exact domain, paths, queries, fragments, and ports", () => {
      expect(site.contains("example.com")).toBe(true);
      expect(site.contains("example.com/")).toBe(true);
      expect(site.contains("example.com/foo")).toBe(true);
      expect(site.contains("example.com/foo/bar")).toBe(true);
      expect(site.contains("example.com?a=1")).toBe(true);
      expect(site.contains("example.com#top")).toBe(true);
      expect(site.contains("example.com:8080")).toBe(true);
      expect(site.contains("example.com:8080/foo")).toBe(true);
    });

    it("does not match other domains sharing the same prefix, subdomains, or userinfo", () => {
      expect(site.contains("example.com.evil.org")).toBe(false);
      expect(site.contains("example.com.evil.org/foo")).toBe(false);
      expect(site.contains("example.company")).toBe(false);
      expect(site.contains("example.com-test.org")).toBe(false);
      expect(site.contains("sub.example.com")).toBe(false);
      expect(site.contains("example.com@other.org")).toBe(false);
      expect(site.contains("example.com:8080@other.org")).toBe(false);
      expect(site.contains("example.com:pass@other.org")).toBe(false);
      expect(site.contains("example.com:")).toBe(false);
      expect(site.contains("example.com:8080abc/foo")).toBe(false);
    });
  });

  describe("domain with explicit port", () => {
    const site = new BlockedSite("example.com:80", "soft");

    it("matches exact port and its paths, queries, and fragments", () => {
      expect(site.contains("example.com:80")).toBe(true);
      expect(site.contains("example.com:80/")).toBe(true);
      expect(site.contains("example.com:80/foo")).toBe(true);
      expect(site.contains("example.com:80?a=1")).toBe(true);
      expect(site.contains("example.com:80#top")).toBe(true);
    });

    it("does not match a different port sharing the same numeric prefix", () => {
      expect(site.contains("example.com:8080")).toBe(false);
      expect(site.contains("example.com:8080/foo")).toBe(false);
    });
  });

  describe("trailing slash preserved", () => {
    it("matches subpaths under a trailing-slash path rule", () => {
      const site = new BlockedSite("note.com/ikemo/", "soft");

      expect(site.contains("note.com/ikemo/")).toBe(true);
      expect(site.contains("note.com/ikemo/n/abc")).toBe(true);
      expect(site.contains("note.com/ikemo/?foo=1")).toBe(true);
      expect(site.contains("note.com/ikemo/#top")).toBe(true);
      expect(site.contains("note.com/ikemo")).toBe(false);
      expect(site.contains("note.com/ikemo333")).toBe(false);
    });

    it("matches paths under a trailing-slash domain rule", () => {
      const site = new BlockedSite("example.com/", "soft");

      expect(site.contains("example.com/")).toBe(true);
      expect(site.contains("example.com/foo")).toBe(true);
      expect(site.contains("example.com")).toBe(false);
      expect(site.contains("example.com.evil.org")).toBe(false);
    });
  });

  describe("query string boundary", () => {
    it("respects parameter boundaries when rule includes a query", () => {
      const site = new BlockedSite("example.com/search?q=foo", "soft");

      expect(site.contains("example.com/search?q=foo")).toBe(true);
      expect(site.contains("example.com/search?q=foo&page=2")).toBe(true);
      expect(site.contains("example.com/search?q=foo#top")).toBe(true);
      expect(site.contains("example.com/search?q=foobar")).toBe(false);
      expect(site.contains("example.com/search?q=foo/bar")).toBe(false);
    });

    it("allows continuation only for the first query delimiter or trailing ampersand", () => {
      const queryStart = new BlockedSite("example.com/search?", "soft");
      expect(queryStart.contains("example.com/search?q=foo")).toBe(true);

      const queryAmp = new BlockedSite("example.com/search?q=foo&", "soft");
      expect(queryAmp.contains("example.com/search?q=foo&page=2")).toBe(true);

      const trailingQuestionInValue = new BlockedSite(
        "example.com/search?q=foo?",
        "soft",
      );
      expect(
        trailingQuestionInValue.contains("example.com/search?q=foo?"),
      ).toBe(true);
      expect(
        trailingQuestionInValue.contains("example.com/search?q=foo?&page=2"),
      ).toBe(true);
      expect(
        trailingQuestionInValue.contains("example.com/search?q=foo?#top"),
      ).toBe(true);
      expect(
        trailingQuestionInValue.contains("example.com/search?q=foo?bar"),
      ).toBe(false);
    });
  });

  describe("edge cases", () => {
    it("never matches when rule url is empty", () => {
      const site = new BlockedSite("", "soft");

      expect(site.contains("example.com")).toBe(false);
      expect(site.contains("")).toBe(false);
    });

    it("only matches exact fragment when rule includes a fragment", () => {
      const site = new BlockedSite("example.com/page#sec", "soft");

      expect(site.contains("example.com/page#sec")).toBe(true);
      expect(site.contains("example.com/page#sec/sub")).toBe(false);
      expect(site.contains("example.com/page#sec2")).toBe(false);
    });
  });
});

describe("BlockedSites", () => {
  it("matches full URLs with protocol and fragment while respecting boundaries", () => {
    const sites = new BlockedSites([new BlockedSite("note.com/ikemo", "soft")]);

    expect(sites.matches("https://note.com/ikemo")?.url).toBe("note.com/ikemo");
    expect(sites.matches("https://note.com/ikemo/")?.url).toBe(
      "note.com/ikemo",
    );
    expect(sites.matches("https://note.com/ikemo/n/abc")?.url).toBe(
      "note.com/ikemo",
    );
    expect(sites.matches("https://note.com/ikemo?foo=1")?.url).toBe(
      "note.com/ikemo",
    );
    expect(sites.matches("https://note.com/ikemo#top")?.url).toBe(
      "note.com/ikemo",
    );
    expect(sites.matches("https://note.com/ikemo333")).toBeUndefined();
  });

  it("prefers the longest matching rule without false prefix matches", () => {
    const sites = new BlockedSites([
      new BlockedSite("note.com", "soft"),
      new BlockedSite("note.com/ikemo", "hard"),
    ]);

    expect(sites.matches("https://note.com/ikemo/n/abc")).toEqual(
      new BlockedSite("note.com/ikemo", "hard"),
    );
    expect(sites.matches("https://note.com/ikemo333/n/abc")).toEqual(
      new BlockedSite("note.com", "soft"),
    );
    expect(sites.matches("https://note.com.evil.org/foo")).toBeUndefined();
  });

  it("contains respects URL boundary matching", () => {
    const sites = new BlockedSites([new BlockedSite("note.com/ikemo", "soft")]);

    expect(sites.contains("note.com/ikemo/n/abc")).toBe(true);
    expect(sites.contains("note.com/ikemo333")).toBe(false);
  });

  it("matches scheme-prefixed stored rules without mutating their stored key", () => {
    const domainRule = new BlockedSite("https://example.com", "soft");
    const pathRule = new BlockedSite("https://note.com/ikemo", "hard");
    const sites = new BlockedSites([domainRule, pathRule]);

    expect(sites.matches("https://note.com/ikemo/n/1")).toBe(pathRule);
    expect(sites.matches("https://note.com/ikemo333")).toBeUndefined();
    expect(sites.matches("https://example.com:8080/a")).toBe(domainRule);
    expect(sites.matches("https://example.com.evil.org")).toBeUndefined();

    // Stored keys remain unchanged for lookup/editing/deletion.
    expect(domainRule.url).toBe("https://example.com");
    expect(pathRule.url).toBe("https://note.com/ikemo");
    expect(sites.find("https://note.com/ikemo")).toBe(pathRule);
  });

  it("compares longest match using scheme-stripped rule lengths", () => {
    const schemeDomainRule = new BlockedSite("https://note.com", "soft");
    const plainPathRule = new BlockedSite("note.com/ikemo", "hard");
    const sites = new BlockedSites([schemeDomainRule, plainPathRule]);

    expect(sites.matches("https://note.com/ikemo/n/abc")).toBe(plainPathRule);
    expect(sites.matches("https://note.com/ikemo333/n/abc")).toBe(
      schemeDomainRule,
    );
  });

  it("prefers hard block over soft block when scheme-stripped lengths tie regardless of order", () => {
    const softWithScheme = new BlockedSite("https://note.com/ikemo", "soft");
    const hardPlain = new BlockedSite("note.com/ikemo", "hard");

    const softFirst = new BlockedSites([softWithScheme, hardPlain]);
    const hardFirst = new BlockedSites([hardPlain, softWithScheme]);

    expect(softFirst.matches("https://note.com/ikemo/n/abc")).toBe(hardPlain);
    expect(hardFirst.matches("https://note.com/ikemo/n/abc")).toBe(hardPlain);
  });
});
