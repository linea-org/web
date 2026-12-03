import { defineArrayMember, defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoTitle",
      title: "Title tag",
      type: "string",
      description:
        "Optional. The full <title> when it should differ from the headline, brand last (for example \"... | Linea Labs\"). Leave empty to use the headline plus \" · Linea\".",
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "date",
      title: "Publish date",
      type: "date",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      type: "string",
      initialValue: "Linea Labs",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      type: "text",
      rows: 3,
      description: "Shown under the title and used as the meta description.",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: "image",
      title: "Hero image",
      type: "image",
      description: "Product screenshot, 1627 x 967 works best.",
      options: { hotspot: false },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alt text",
          description: "What the image shows. Leave empty only if it is purely decorative.",
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "socialImage",
      title: "Social card (optional)",
      type: "image",
      description:
        "A finished 1200 x 630 PNG or JPG used as the Open Graph and Twitter card as it is. Leave empty to generate the usual card from the title and hero image.",
      options: { hotspot: false },
    }),
    defineField({
      name: "tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "body",
      type: "array",
      validation: (rule) => rule.required(),
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraph", value: "normal" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Strong", value: "strong" },
              { title: "Emphasis", value: "em" },
              { title: "Code", value: "code" },
            ],
            annotations: [
              {
                name: "link",
                type: "object",
                title: "Link",
                fields: [
                  defineField({
                    name: "href",
                    type: "url",
                    validation: (rule) =>
                      rule.uri({
                        allowRelative: true,
                        scheme: ["http", "https", "mailto"],
                      }),
                  }),
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          fields: [
            defineField({
              name: "alt",
              type: "string",
              title: "Alt text",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              type: "string",
              title: "Caption",
              description: "Optional one-line caption shown under the image.",
            }),
          ],
        }),
        defineArrayMember({ type: "code" }),
        defineArrayMember({ type: "codeSwitcher" }),
        defineArrayMember({ type: "postTable" }),
        defineArrayMember({ type: "mermaidDiagram" }),
        defineArrayMember({ type: "divider" }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "dateDesc",
      by: [{ field: "date", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "date", media: "image" },
  },
});
