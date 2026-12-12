# THE NIGHT I CHOSE YOU

A private, cinematic royal proposal experience built with React, Vite, TypeScript, GSAP, and Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Personalize content

Update all primary names, messages, login text, and asset paths in `src/data/proposalContent.ts`.

The supplied entrance film is configured as:

```text
public/assets/videos/royal-entrance.mp4
```

Place a properly licensed piano recording at `public/assets/audio/romantic-piano.mp3` if you prefer a recorded track. The current experience uses an unobtrusive browser-generated ambient piano after the invitation is accepted.

## GitHub Pages deployment

1. Push the project to the `main` branch.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, select **GitHub Actions** and save.
4. The included workflow will build and publish `dist/` automatically on the next push.

Pages must be enabled once in repository settings before the first workflow deployment. Until that is done, GitHub's Pages API returns `Not Found` and the public URL displays a 404 even though the app builds successfully.

Vite uses a relative base path, so the site works from both a custom domain and repository subpaths such as:

```text
https://USERNAME.github.io/REPOSITORY/
```

The login gate is a visual experience only and is not secure authentication.
