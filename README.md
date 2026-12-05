# Taiwu Build Planner

A website for planning, saving and sharing character builds for The Scroll of Taiwu (太吾绘卷). Pick skills and equipment, enter base stats, save the build and share its link. Browse other players' builds, star the ones you like, and look up any skill or item in the game data.

- Live site: https://taiwu-planner-client.vercel.app
- Server: [taiwu-planner-server](https://github.com/JarRed0721/taiwu-planner-server)
- Game data API: [taiwu-data-api](https://github.com/JarRed0721/taiwu-data-api)
- Data model (UML): [Design wiki page](https://github.com/JarRed0721/taiwu-planner-server/wiki/Design)

Built as the final project for CS4550 Web Development at Northeastern University. The interface is in English and Chinese.

## Features

| Who | Can do |
|---|---|
| Visitor | Browse and search builds, use the build planner, search the game data, view details and public profiles |
| User | Everything a visitor can, plus save builds, edit and delete their own builds, star other people's builds, favorite game items, edit their profile |
| Admin | Everything a user can, plus delete any build and manage users (change role, ban, delete) |

Unsaved planner changes are kept in the browser tab, so logging in from the planner does not lose them.

## Pages

| Route | Page |
|---|---|
| `/` | Home: introduction, your recent and saved builds, and a build search with sorting |
| `/login`, `/register` | Log in and register |
| `/search` | Search the game data: skills by default, equipment with `?kind=weapon`, `armor` or `accessory`; criteria and filters kept in the URL |
| `/details/:id` | Details of a skill or item, with a favorite button and the builds that use it (linking to the builds and their authors) |
| `/builds/new`, `/builds/:id` | Build planner: skills, equipment, base stats and an estimated stats panel |
| `/profile`, `/profile/:id` | Your profile or another user's: created builds, saved builds, favorite items |
| `/admin/users` | User management (admins only) |
| `/privacy` | Privacy policy |

## Tech stack

- Next.js (App Router) with React and TypeScript
- Tailwind CSS
- axios for calls to the server, with session cookies
- Hosted on Vercel

## Running locally

Requires Node.js 20+ and the [server](https://github.com/JarRed0721/taiwu-planner-server) running.

```
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. `NEXT_PUBLIC_API_BASE` in `.env.local` is the server's URL (`http://localhost:4000` by default).

## Project structure

```
app/
  page.tsx, home/        Home
  search/, details/      Game data search and details
  builds/                Build planner
  profile/               Profiles
  admin/users/           User management
  users/, builds/, saved-builds/, favorites/, game/
                         client.ts files with all HTTP calls, one per domain
  i18n/labels.ts         All interface text in English and Chinese
  components/            Navigation bar, footer, privacy banner, shared parts
```

## Credits

Game data from 太吾百晓册, the in-game encyclopedia of The Scroll of Taiwu by ConchShip Games, exported with the TaiwuEncyclopediaExporter mod. Skill icons come from the Taiwu wiki (taiwu.huijiwiki.com) and belong to ConchShip Games. This is a non-commercial fan project and is not affiliated with ConchShip Games.
