# FRC Rewind

A shareable, story-first seasonal recap for FIRST Robotics Competition teams. Team, event, match, and award data comes from The Blue Alliance.

Live at [thecrown9077.com/rewind](https://thecrown9077.com/rewind).

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add a **Read API v3** key as `TBA_AUTH_KEY`.
4. Start with `npm run dev` and open `http://localhost:3000`.

The TBA key is only read by the server route and is never sent to the browser.

## Product notes

- A direct result can be shared with `/rewind?team=9077&year=2026`.
- The last story card can generate a 1080×1920 PNG poster.
- This is an unofficial community project and is not affiliated with FIRST or The Blue Alliance.
