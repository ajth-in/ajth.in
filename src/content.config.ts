import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.coerce.date(),
    summary: z.string(),
  }),
});

const talks = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/talks" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    talkDate: z.string(),
    venue: z.string(),
    location: z.string(),
    summary: z.string(),
    videoUrl: z.string().optional(),
    articleUrl: z.string().optional(),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/publications" }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.coerce.date(),
    summary: z.string(),
    authors: z.string(),
    venue: z.string(),
    year: z.string(),
    doi: z.string(),
    paperUrl: z.string(),
    codeUrl: z.string(),
    results: z.string(),
  }),
});

const writeups = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/write-ups" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    publishedAt: z.coerce.date(),
    summary: z.string(),
    repository: z.string().optional(),
    prUrl: z.string().optional(),
    order: z.number().optional(),
  }),
});

const skullmaster = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/skullmaster" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    remoteSource: z.string(),
  }),
});

export const collections = { blog, talks, publications, writeups, skullmaster };
