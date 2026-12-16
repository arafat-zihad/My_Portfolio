export type WritingPost = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  publishedAt: string;
  sections: { id: string; title: string; paragraphs: string[] }[];
};

export const writing: WritingPost[] = [
  {
    slug: 'static-portfolio-with-a-worker-api',
    title: 'A static portfolio with a Worker API',
    summary: 'How the project catalog comes from Hono while the public portfolio still ships as static HTML.',
    category: 'Architecture',
    publishedAt: '2026-12-13',
    sections: [
      {
        id: 'where-the-api-fits',
        title: 'Where the API fits',
        paragraphs: [
          'The project archive and detail pages use the same catalog. When the Worker URL is configured, Next.js fetches that catalog during the build. The project descriptions, titles, and links are then present in the exported HTML.',
        ],
      },
      {
        id: 'what-visitors-load',
        title: 'What visitors load',
        paragraphs: [
          'Opening a project page does not trigger a catalog request from the browser. The status page is the exception. It checks the running Worker directly so that the connection can be verified independently of the build.',
        ],
      },
      {
        id: 'publishing-changes',
        title: 'Publishing changes',
        paragraphs: [
          'With the API-backed build, the Worker needs to publish the updated catalog first. Rebuilding the frontend then updates the archive, project detail pages, and sitemap together. Local builds can use the repository catalog when a Worker URL is unavailable.',
        ],
      },
    ],
  },
  {
    slug: 'checking-a-static-site-without-javascript',
    title: 'Checking a static site without JavaScript',
    summary: 'A quick way to separate the content shipped in HTML from interactions that need the browser runtime.',
    category: 'Testing',
    publishedAt: '2026-12-13',
    sections: [
      {
        id: 'start-with-a-direct-url',
        title: 'Start with a direct URL',
        paragraphs: [
          'Disable JavaScript and open a project detail URL directly. Check the title, description, and source links. Then navigate there again from the project archive. Both paths should reach the same complete page.',
        ],
      },
      {
        id: 'check-the-initial-response',
        title: 'Check the initial response',
        paragraphs: [
          'Inspect the HTML response for the main heading, canonical URL, and project copy. A screenshot can verify the layout, while the response confirms which content was supplied before any script could run.',
        ],
      },
      {
        id: 'test-interactions-separately',
        title: 'Test interactions separately',
        paragraphs: [
          'Enable JavaScript again to test the mobile menu and writing filters. Keeping these checks separate makes it clear which failures affect access to the content and which affect the interactive controls.',
        ],
      },
    ],
  },
];

export function writingPath(post: Pick<WritingPost, 'slug'>) {
  return `/writing/${post.slug}`;
}

export function readingMinutes(post: WritingPost) {
  const words = post.sections.flatMap((section) => section.paragraphs).join(' ').trim().split(/\s+/);
  return Math.max(1, Math.ceil(words.length / 220));
}
