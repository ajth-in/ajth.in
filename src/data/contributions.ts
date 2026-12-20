export interface Contribution {
  order: number;
  title: string;
  repository: string;
  description: string;
  labels: string[];
  details: string;
  prUrl: string;
  linkLabel?: string;
  writeupUrl?: string;
}

export interface ContributionGroup {
  name: string;
  items: Contribution[];
}

export const contributions: Contribution[] = [
  {
    order: 1,
    title: "Resetting React Hook Form When the values Prop Returns",
    repository: "react-hook-form/react-hook-form",
    description:
      "Fixed useForm failing to reset when the values prop was removed and later re-added with content equal to the old prop.",
    labels: ["useForm", "Form state"],
    details:
      "useForm keeps the last values prop to avoid redundant resets, so I cleared that cache when values became undefined to let a returning prop reset the form again.",
    prUrl: "https://github.com/react-hook-form/react-hook-form/pull/14166",
  },
  {
    order: 2,
    title: "Fixing an MDX Component Resolution Bug in Astro",
    repository: "withastro/astro",
    description:
      "Fixed an MDX compiler bug where a component imported after its usage could be resolved as missing.",
    labels: ["MDX compiler", "Build tooling"],
    details:
      "Astro collected imports and resolved JSX in one HAST pass, so I split them into ordered collection and resolution passes.",
    prUrl: "https://github.com/withastro/astro/pull/18880",
    writeupUrl: "/write-ups/astro-mdx-import-order/",
  },
  {
    order: 3,
    title: "Reference-Style Images Ignored by Astro's Sätteri Processor",
    repository: "withastro/astro",
    description:
      "Reported that reference-style images were never collected into image paths and were skipped by Astro's Markdown/MDX image processing.",
    labels: ["Issue report", "MDX compiler"],
    details:
      "The image collector only visited inline image nodes, so imageReference definitions such as ![logo][logo] never reached localImagePaths or remoteImagePaths. Maintainers verified the fix in PR #19050.",
    prUrl: "https://github.com/withastro/astro/issues/19012",
    linkLabel: "Issue",
  },
  {
    order: 4,
    title: "A Two-Year-Old Bug That Let Failed Commitlint Checks Pass",
    repository: "conventional-changelog/commitlint",
    description:
      "Fixed @commitlint/travis-cli exiting successfully when the underlying commitlint command failed.",
    labels: ["CI reliability", "Process execution"],
    details:
      "tinyexec does not reject non-zero exits by default, so I added throwOnError to both helpers and a failing test fixture.",
    prUrl: "https://github.com/conventional-changelog/commitlint/pull/5188",
    writeupUrl: "/write-ups/commitlint-travis-cli-failures/",
  },
  {
    order: 5,
    title: "When .git Is a Symlink: Fixing Commitlint's Git Directory Detection",
    repository: "conventional-changelog/commitlint",
    description:
      "Fixed commitlint --edit failing with EISDIR when the repository's .git entry was a symlink.",
    labels: ["Git internals", "Filesystem edge cases"],
    details:
      "lstat inspects the symlink itself, so I switched to stat to follow the .git link while preserving pointer-file support.",
    prUrl: "https://github.com/conventional-changelog/commitlint/pull/5157",
    writeupUrl: "/write-ups/commitlint-symlinked-git/",
  },
  {
    order: 6,
    title: "Fixing Keyboard Navigation When Every Select Option Is Disabled",
    repository: "bejamas/data-slot",
    description:
      "Fixed a keyboard trap where Escape and Tab could not close a select when all options were disabled.",
    labels: ["Keyboard accessibility", "Select primitive"],
    details:
      "The keydown handler returned before Escape or Tab ran when no items were enabled, so I exempted those dismiss keys.",
    prUrl: "https://github.com/bejamas/data-slot/pull/58",
  },
  {
    order: 7,
    title: "Fixing Space Key Handling During Select Typeahead Search",
    repository: "bejamas/data-slot",
    description:
      "Fixed Space selecting the highlighted option in the middle of a multi-word typeahead search.",
    labels: ["Typeahead UX", "Keyboard interactions"],
    details:
      "Typeahead now checks whether Space extends a search before falling back to selecting the highlighted option.",
    prUrl: "https://github.com/bejamas/data-slot/pull/59",
  },
  {
    order: 8,
    title: "Removing a Dead Remote Fetch From Commitlint's Travis CLI",
    repository: "conventional-changelog/commitlint",
    description:
      "Removed @commitlint/travis-cli's never-invoked base and source remote fetch, since Travis already checks out both ends of the commit range.",
    labels: ["CI reliability", "Dead code removal"],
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
