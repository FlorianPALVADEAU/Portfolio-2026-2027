const image = (name: string) => ({
  src: `/projects/meet-florian/${name}.webp`,
  width: 1920,
  height: 1280,
});

export default {
  slug: "meet-florian",
  year: 2026,
  stack: ["Python", "FastAPI", "Amazon Bedrock", "Next.js", "Three.js"],
  cover: { ...image("office"), depth: "/projects/meet-florian/depth.webp" },
  teaser: {
    poster: { src: "/projects/meet-florian/teaser-poster.webp", width: 1280, height: 720 },
    video: "/projects/meet-florian/teaser.mp4",
  },
  blocks: [
    {
      id: "links",
      type: "links",
      items: [
        { id: "chat", href: "https://meet.palvadeau.ch" },
        { id: "code", href: "https://github.com/FlorianPALVADEAU/MeetWithFlorian" },
      ],
    },
    { id: "context", type: "text" },
    { id: "problem", type: "text" },
    { id: "role", type: "text" },
    { id: "frontend", type: "text" },
    { id: "accelerator", type: "text" },
    { id: "drawing", type: "text" },
    {
      id: "stack",
      type: "stack",
      items: ["Python", "FastAPI", "Amazon Bedrock", "Next.js", "Three.js"],
    },
    { id: "answering", type: "text" },
    { id: "lighter", type: "text" },
    { id: "results", type: "results" },
    { id: "lessons", type: "challenges" },
    { id: "making-of", type: "media", image: image("making-of") },
    { id: "answer-medal", type: "media", image: image("answer-medal") },
    { id: "answer-honest", type: "media", image: image("answer-honest") },
    { id: "answer-certificates", type: "media", image: image("answer-certificates") },
    { id: "phones", type: "media", image: image("phones") },
  ],
};
