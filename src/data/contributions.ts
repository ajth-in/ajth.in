export interface Contribution {
  order: number;
  title: string;
  repository: string;
  description: string;
  labels: string[];
  details: string;
  prUrl: string;
  writeupUrl?: string;
}

export interface ContributionGroup {
  name: string;
  items: Contribution[];
}

export const contributions: Contribution[] = [
  {
    order: 1,
    title: "Fixing an MDX Component Resolution Bug in Astro",
    repository: "withastro/astro",
    description:
      "Fixed an MDX compiler bug where a component imported after its usage could be resolved as missing.",
    labels: ["Astro contributor", "MDX compiler", "Build tooling"],
    details:
      "Astro collected imports and resolved JSX in one HAST pass, so I split them into ordered collection and resolution passes.",
    prUrl: "https://github.com/withastro/astro/pull/18880",
    writeupUrl: "/write-ups/astro-mdx-import-order/",
  },
  {
    order: 2,
    title: "A Two-Year-Old Bug That Let Failed Commitlint Checks Pass",
    repository: "conventional-changelog/commitlint",
    description:
      "Fixed @commitlint/travis-cli exiting successfully when the underlying commitlint command failed.",
    labels: ["commitlint contributor", "CI reliability", "Process execution"],
    details:
      "tinyexec does not reject non-zero exits by default, so I added throwOnError to both helpers and a failing test fixture.",
    prUrl: "https://github.com/conventional-changelog/commitlint/pull/5188",
    writeupUrl: "/write-ups/commitlint-travis-cli-failures/",
  },
  {
    order: 3,
    title: "When .git Is a Symlink: Fixing Commitlint's Git Directory Detection",
    repository: "conventional-changelog/commitlint",
    description:
      "Fixed commitlint --edit failing with EISDIR when the repository's .git entry was a symlink.",
    labels: ["commitlint contributor", "Git internals", "Filesystem edge cases"],
    details:
      "lstat inspects the symlink itself, so I switched to stat to follow the .git link while preserving pointer-file support.",
    prUrl: "https://github.com/conventional-changelog/commitlint/pull/5157",
    writeupUrl: "/write-ups/commitlint-symlinked-git/",
  },
  {
    order: 4,
    title: "Fixing Keyboard Navigation When Every Select Option Is Disabled",
    repository: "bejamas/data-slot",
    description:
      "Fixed a keyboard trap where Escape and Tab could not close a select when all options were disabled.",
    labels: ["data-slot contributor", "Keyboard accessibility", "Select primitive"],
    details:
      "The keydown handler returned before Escape or Tab ran when no items were enabled, so I exempted those dismiss keys.",
    prUrl: "https://github.com/bejamas/data-slot/pull/58",
  },
  {
    order: 5,
    title: "Fixing Space Key Handling During Select Typeahead Search",
    repository: "bejamas/data-slot",
    description:
      "Fixed Space selecting the highlighted option in the middle of a multi-word typeahead search.",
    labels: ["data-slot contributor", "Typeahead UX", "Keyboard interactions"],
    details:
      "Typeahead now checks whether Space extends a search before falling back to selecting the highlighted option.",
    prUrl: "https://github.com/bejamas/data-slot/pull/59",
  },
  {
    order: 6,
    title: "Removing a Dead Remote Fetch From Commitlint's Travis CLI",
    repository: "conventional-changelog/commitlint",
    description:
      "Removed @commitlint/travis-cli's never-invoked base and source remote fetch, since Travis already checks out both ends of the commit range.",
    labels: ["commitlint contributor", "CI reliability", "Dead code removal"],
    details:
      "The fetches were passed to Promise.all as thunks, so they never ran. Making them real would break non-GitHub and private repos, so I deleted the dead code instead.",
    prUrl: "https://github.com/conventional-changelog/commitlint/pull/5201",
  },
];

export function groupByRepository(
  items: Contribution[] = contributions,
): ContributionGroup[] {
  const groups = new Map<string, Contribution[]>();

  for (const item of items) {
    if (!groups.has(item.repository)) {
      groups.set(item.repository, []);
    }
    groups.get(item.repository)!.push(item);
  }

  return Array.from(groups, ([name, groupItems]) => ({
    name,
    items: groupItems,
  }));
}
