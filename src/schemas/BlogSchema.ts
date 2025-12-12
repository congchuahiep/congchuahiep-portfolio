import { z } from "astro/zod";

const BlogSchema = z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
  })


export default BlogSchema;
