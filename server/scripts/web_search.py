#!/usr/bin/env python3
"""
web_search.py — search the web and scrape pages for the NexusGraph ingestion flow.

Invoked by the Node backend (PythonSearchProvider) via child_process, NOT a shell,
so arguments arrive as a real argv array (no shell-injection surface here).

Subcommands:
  search "<query>" [--max N]   -> stdout JSON: [{ "title", "url", "snippet" }, ...]
  scrape "<url>"               -> stdout JSON: { "title", "url", "text" }

Contract with the caller:
  - On success: a single JSON document is written to stdout, exit code 0.
  - On failure: a human-readable message is written to stderr, exit code != 0.

Security / robustness:
  - Only http/https URLs are scraped.
  - SSRF guard: the resolved host must be a public IP (no loopback/private/link-local/
    reserved ranges). Re-validated on every redirect hop.
  - Hard limits on fetch timeout, response size, and redirect hops.

Dependencies: see requirements.txt (ddgs, trafilatura, requests, beautifulsoup4).
"""

import argparse
import ipaddress
import json
import socket
import sys
from urllib.parse import urlparse, urljoin

# --- Limits ------------------------------------------------------------------

FETCH_TIMEOUT = 15          # seconds per HTTP request
MAX_BYTES = 5 * 1024 * 1024  # 5 MB cap on a scraped response body
MAX_REDIRECTS = 3
MAX_RESULTS_CAP = 20
USER_AGENT = "NexusGraphBot/1.0 (+knowledge-base ingestion)"


def fail(message):
    """Write an error to stderr and exit non-zero."""
    print(message, file=sys.stderr)
    sys.exit(1)


# --- SSRF guard --------------------------------------------------------------

def _host_is_public(host):
    """True only if every resolved address for `host` is a global/public IP."""
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror:
        return False
    addrs = {info[4][0] for info in infos}
    if not addrs:
        return False
    for addr in addrs:
        try:
            ip = ipaddress.ip_address(addr)
        except ValueError:
            return False
        if (
            ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_reserved
            or ip.is_multicast
            or ip.is_unspecified
        ):
            return False
    return True


def _validate_url(url):
    """Reject non-http(s) schemes and non-public hosts. Returns the parsed result."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        fail(f"Unsupported URL scheme: {parsed.scheme or '(none)'}")
    if not parsed.hostname:
        fail("URL has no host")
    if not _host_is_public(parsed.hostname):
        fail("Refusing to fetch a non-public/internal address (SSRF guard)")
    return parsed


# --- HTTP fetch with manual, validated redirects -----------------------------

def _fetch(url):
    """
    Fetch `url` following at most MAX_REDIRECTS hops, re-validating the host on
    each hop, capping body size, and enforcing a timeout. Returns response text.
    """
    import requests

    current = url
    for _ in range(MAX_REDIRECTS + 1):
        _validate_url(current)
        resp = requests.get(
            current,
            timeout=FETCH_TIMEOUT,
            allow_redirects=False,
            headers={"User-Agent": USER_AGENT},
            stream=True,
        )

        if resp.is_redirect or resp.status_code in (301, 302, 303, 307, 308):
            location = resp.headers.get("Location")
            resp.close()
            if not location:
                fail("Redirect with no Location header")
            current = urljoin(current, location)
            continue

        if resp.status_code != 200:
            resp.close()
            fail(f"HTTP {resp.status_code} when fetching the page")

        # Read up to MAX_BYTES, then stop.
        chunks = []
        total = 0
        for chunk in resp.iter_content(chunk_size=65536):
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
            if total >= MAX_BYTES:
                break
        resp.close()
        encoding = resp.encoding or "utf-8"
        return b"".join(chunks).decode(encoding, errors="replace"), current

    fail("Too many redirects")


# --- Subcommands -------------------------------------------------------------

def cmd_search(query, max_results):
    from ddgs import DDGS

    max_results = max(1, min(max_results, MAX_RESULTS_CAP))
    results = []
    try:
        with DDGS() as ddgs:
            for r in ddgs.text(query, max_results=max_results):
                url = r.get("href") or r.get("url") or ""
                if not url:
                    continue
                results.append(
                    {
                        "title": (r.get("title") or url).strip(),
                        "url": url.strip(),
                        "snippet": (r.get("body") or r.get("snippet") or "").strip(),
                    }
                )
    except Exception as exc:  # noqa: BLE001 - surface any provider error to the caller
        fail(f"Search failed: {exc}")

    print(json.dumps(results, ensure_ascii=False))


def cmd_scrape(url):
    parsed = _validate_url(url)
    html, final_url = _fetch(url)

    text = ""
    try:
        import trafilatura

        extracted = trafilatura.extract(
            html,
            include_comments=False,
            include_tables=True,
            favor_recall=True,
        )
        if extracted:
            text = extracted.strip()
    except Exception:  # noqa: BLE001 - fall back to BeautifulSoup below
        text = ""

    title = parsed.hostname or final_url
    if not text:
        # Fallback: strip tags with BeautifulSoup and take visible text.
        from bs4 import BeautifulSoup

        soup = BeautifulSoup(html, "html.parser")
        for tag in soup(["script", "style", "noscript", "template"]):
            tag.decompose()
        if soup.title and soup.title.string:
            title = soup.title.string.strip()
        text = " ".join(soup.get_text(separator=" ").split())
    else:
        # trafilatura succeeded — still try to grab a nicer <title>.
        try:
            from bs4 import BeautifulSoup

            soup = BeautifulSoup(html, "html.parser")
            if soup.title and soup.title.string:
                title = soup.title.string.strip()
        except Exception:  # noqa: BLE001
            pass

    if not text:
        fail("No readable text could be extracted from the page")

    print(json.dumps({"title": title, "url": final_url, "text": text}, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description="Web search/scrape for NexusGraph ingestion")
    sub = parser.add_subparsers(dest="command", required=True)

    p_search = sub.add_parser("search", help="search the web for a query")
    p_search.add_argument("query")
    p_search.add_argument("--max", type=int, default=8, dest="max_results")

    p_scrape = sub.add_parser("scrape", help="fetch and clean a single URL")
    p_scrape.add_argument("url")

    args = parser.parse_args()

    if args.command == "search":
        cmd_search(args.query, args.max_results)
    elif args.command == "scrape":
        cmd_scrape(args.url)


if __name__ == "__main__":
    main()
