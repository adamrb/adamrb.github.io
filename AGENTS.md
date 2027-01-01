# adamrb.com

Adam Boeglin's site. Astro turns the Markdown in `src/content/` into static
HTML. A push to `master` deploys it to GitHub Pages, so a push is a publish.

## Add a post

Create `src/content/posts/YYYY-MM-DD-slug.md`. The file name sets the date and
the URL (`/YYYY/MM/DD/slug/`), so don't rename a published post.

```md
---
title: What the post is called
description: One or two plain sentences, 200 characters at most. Used in lists, search results and RSS.
tags: [project]         # if it's about something Adam built; lists it on /projects/
featured: true          # optional, puts it in the cards at the top of the home page; needs an image
image: ../../assets/projects/name/photo.jpg    # optional, shown under the title
imageAlt: What the image shows
links:                  # optional, buttons under the title
  - label: Code on GitHub
    url: https://github.com/adamrb/name
draft: true              # leave this on until Adam approves the post
---
```

Put images in `src/assets/posts/` and link them relatively:
`![What the image shows](../../assets/posts/name.png)`. Images in `src/assets`
don't appear in the RSS feed text, so use `public/images/` and
`![...](/images/name.png)` if the post needs them there.

Everything is a post. A project is a post with the `project` tag. There are no
separate project pages. Date a project's post by when Adam built it, even if
the post is written later. Don't use a path that matches a repo with its own GitHub Pages site
(`/blue-prince-dartboard-puzzle-solver/`).

## Sidebar

`src/components/Sidebar.astro` shows the five newest posts and Adam's GitHub
repos on every page. Posts appear by themselves. When a project gets a new
public repo, add it to `src/data/github.ts`, and link the post from the repo's
README and its website field.

Adam's profiles on other sites are in `src/data/profiles.ts`. They go in the
footer and the structured data (`src/lib/schema.ts`).

## Photos

Put a project's pictures in `src/assets/projects/<name>/`. Two images in one
paragraph show side by side. Before adding a photo, look for people,
reflections, screens, labels, mail and pet tags (phone numbers) in it at full
size, cover them with a solid patch and not a blur, and strip the metadata, which can
hold the location (saving it through `sharp` does that). Only use Adam's own
photos, never a shop's product pictures. If there aren't any, use screenshots
from the emulator or a rendering of the device's own screen, and say so.

## Tell the story in order

- Go in the order things were built: what was wrong, what Adam built for it,
  then the next problem. Never say he wants to add something and then show it
  finished further down. Only work that isn't done goes at the end.
- Put each picture at the step it shows, and use pictures all the way through.
- Link the GitHub repo, or the exact file in it, where the text talks about it.
  Link the other open source projects it uses too.
- Link the product page or Amazon listing for each thing Adam bought, the first
  time it comes up. Use the exact one he ordered, as a plain link with no
  affiliate tag.
- Leave out how the screens' layout changed between versions. Say what they show.
- Leave out debugging. No bug stories, failed attempts or lines from
  troubleshooting chats. Say how it works now.

## Rules

- Everything here is public, including drafts in the repo. No private repos,
  addresses, internal hostnames, IPs, credentials, employer details or other
  people's information.
- Posts go out under Adam's name. Write in first person, in his voice, and only
  say things that the project's repo or Adam backs up. No em dashes.
- State how things work. Don't write what was surprising, what it felt like, or
  what Adam was thinking when he decided on it. "A pressure profile sets the
  pressure to aim for at each point in the shot", not "The pressure's changing
  the whole way through, so I wanted a whole profile instead of one number".
- Adam is technical and so are the readers. Give the actual detail: the license
  (GPLv3, MIT), chip, protocol, baud rate, voltage, library. "Decent's app is
  GPLv3 and mine is MIT", not "has a different license than mine". Check each
  one against the source.
- No mic drops. No short dramatic closing lines, then-and-now reveals, dates used
  for effect, or teaser headings. Explain the project and stop.
- New posts start with `draft: true`. Only Adam decides to publish one.
- Leave posts with `archive: true` alone. They're the 2007 to 2013 blog.

## Check it

- `npm run dev` shows the site with drafts.
- `npm run check` type-checks, builds, and looks for broken internal links. The
  deploy runs the same command and stops if it fails.
