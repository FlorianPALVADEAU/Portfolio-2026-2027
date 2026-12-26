import { MediaBlock } from "@/components/molecules/media-block";
import { StoryPanel } from "@/components/molecules/story-panel";
import { type Block, BlockList } from "@/components/organisms/block-list";
import { ProjectBack } from "@/components/organisms/project-back";
import { ProjectBar } from "@/components/organisms/project-bar";
import { ProjectIntro } from "@/components/organisms/project-intro";
import { ProjectOutro } from "@/components/organisms/project-outro";
import { CHAT_HREF } from "@/features/ask-florian";
import { MAIN_ID } from "@/features/route-focus";
import { StoryRail } from "@/features/story-rail";
import { chatApiUrl } from "@/lib/env";
import type { Locale, Messages } from "@/lib/i18n";

type ProjectDetailProps = {
  locale: Locale;
  messages: Messages["project"];
  playerLabels: Messages["player"];
  /** The project to read after this one, if there is another. */
  next: { slug: string; title: string } | null;
  cvHref: string | null;
  project: {
    title: string;
    summary: string;
    role: string;
    year: number;
    cover: { src: string; width: number; height: number; alt: string };
    teaser?: {
      poster: { src: string; width: number; height: number };
      video?: string | undefined;
      label: string;
    };
    blocks: readonly Block[];
  };
};

/**
 * A project as a story: the intro, the first text blocks, the cover, the rest of the text as one
 * band of columns, the pictures, then where to go next. The stack and the links are lifted into the
 * intro, where they are seen first.
 */
/** Text blocks read before the cover; the rest of the text follows it. */
const TEXT_BEFORE_COVER = 3;

export function ProjectDetail({
  locale,
  messages,
  playerLabels,
  next,
  cvHref,
  project,
}: ProjectDetailProps) {
  const stack = project.blocks.find((block) => block.type === "stack");
  const links = project.blocks.find((block) => block.type === "links");
  const story = project.blocks.filter((block) => block.type !== "stack" && block.type !== "links");
  const texts = story.filter((block) => block.type !== "media");
  const visuals = story.filter((block) => block.type === "media");

  return (
    <main id={MAIN_ID} tabIndex={-1} className="focus:outline-none">
      <ProjectBack locale={locale} label={messages.back} />
      <ProjectBar
        locale={locale}
        labels={{ back: messages.back, next: messages.next }}
        next={next}
      />
      <StoryRail label={messages.story}>
        <ProjectIntro
          title={project.title}
          summary={project.summary}
          teaser={project.teaser ?? null}
          playerLabels={playerLabels}
          facts={[
            { label: messages.role, value: project.role },
            { label: messages.year, value: String(project.year) },
          ]}
          stack={stack?.type === "stack" ? { title: stack.title, items: stack.items } : null}
          links={
            links?.type === "links"
              ? links.items
                  // A site built without the chat has nothing behind this link.
                  .filter(({ href }) => href !== CHAT_HREF || chatApiUrl)
                  .map(({ id, href }) => ({ id, href, label: links.labels[id] ?? id }))
              : []
          }
        />
        <BlockList blocks={texts.slice(0, TEXT_BEFORE_COVER)} />
        <StoryPanel size="media">
          <MediaBlock image={project.cover} alt={project.cover.alt} priority />
        </StoryPanel>
        <BlockList blocks={texts.slice(TEXT_BEFORE_COVER)} startAt={TEXT_BEFORE_COVER} />
        <BlockList blocks={visuals} />
        <ProjectOutro
          locale={locale}
          next={next}
          labels={{ next: messages.next, contact: messages.contact, cv: messages.cv }}
          cvHref={cvHref}
        />
      </StoryRail>
    </main>
  );
}
