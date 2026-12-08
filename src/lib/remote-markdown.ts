import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: true });
markdown.disable("code");

const remoteContentCache = new Map<string, string | null>();

function toRawUrl(url: string): string {
  // Convert a GitHub "blob" URL into its raw counterpart so we fetch the
  // file contents rather than the HTML page GitHub renders for blobs.
  return url.replace(
    /^https:\/\/github\.com\/(.+?)\/blob\//,
    "https://raw.githubusercontent.com/$1/",
  );
}

export async function fetchRemoteMarkdown(url: string): Promise<string | null> {
  if (remoteContentCache.has(url)) {
    return remoteContentCache.get(url)!;
  }

  try {
    const res = await fetch(toRawUrl(url));
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const text = await res.text();
    // Strip any frontmatter the remote file may contain.
    const withoutFrontmatter = text.replace(/^---[\s\S]*?---\s*/, "");
    const html = markdown.render(withoutFrontmatter);

    remoteContentCache.set(url, html);
    return html;
  } catch (err) {
    console.warn(
      `[skullmaster] Could not fetch "${url}" (${(err as Error).message}); using local content as fallback.`,
    );
    remoteContentCache.set(url, null);
    return null;
  }
}

// Rewrites a link target inside already-rendered HTML. Pass the source
// path (e.g. "/docs/react.md") and the destination (e.g. "/skullmaster/react/").
export function replaceLink(
  content: string,
  src: string,
  destination: string,
): string {
  return content.split(src).join(destination);
}
