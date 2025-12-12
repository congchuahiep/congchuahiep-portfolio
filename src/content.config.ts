import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import BlogSchema from "@/schemas/BlogSchema";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/contents/blogs" }),
  schema: BlogSchema
});

export const collections = { blog };
