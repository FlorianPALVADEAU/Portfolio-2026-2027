export default {
  slug: "meet-florian",
  year: 2026,
  stack: ["Python", "FastAPI", "PostgreSQL", "Amazon Bedrock", "Next.js"],
  cover: { src: "/projects/meet-florian/cover.webp", width: 1920, height: 1280 },
  blocks: [
    {
      id: "links",
      type: "links",
      items: [
        { id: "chat", href: "#chat" },
        { id: "code", href: "https://github.com/FlorianPALVADEAU/MeetWithFlorian" },
      ],
    },
    { id: "context", type: "text" },
    { id: "problem", type: "text" },
    { id: "answering", type: "text" },
    {
      id: "stack",
      type: "stack",
      items: ["Python", "FastAPI", "PostgreSQL, pgvector", "Amazon Bedrock", "Next.js"],
    },
    { id: "decisions", type: "challenges" },
    { id: "results", type: "results" },
    { id: "limits", type: "challenges" },
  ],
};
