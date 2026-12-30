# CyberCIT

CyberCIT is a free website for learning networking and cybersecurity. It has lessons, a simulated Linux machine, a bench for building networks and a 3D server rack. Everything runs in the browser, and nobody needs an account. With one, progress is saved on every device, and people can make their own network exercises.

## What is in it

| Page | Address | What it does |
| --- | --- | --- |
| Home | `#/` | A small working network, and the 12 topics |
| All topics | `#/topics` | Every lesson and lab, with a search |
| Topic | `#/topic/linux` | The lessons and labs of one topic |
| Lesson | `#/lesson/linux-1` | What you learn and what to read first, then notes, diagrams and quiz questions |
| Linux machine | `#/machine`, `#/machine/linux-files` | A desktop with a terminal, a file manager and labs that check your work |
| Network bench | `#/bench`, `#/bench/two-computers` | Connect devices with cables, set IP addresses, and ping |
| Server rack | `#/rack`, `#/rack/rack-order` | Mount equipment in a rack, give it power, patch it, and ping |
| Subnet drill | `#/subnet` | Endless subnetting exercises |
| Sign up, log in, new password | `#/signup`, `#/login`, `#/forgot`, `#/reset/…` | An optional account with an email and a password |
| Account | `#/account` | Progress in every topic, and the exercises someone made |
| Exercise maker | `#/make`, `#/make/12`, `#/mine/12` | Make, edit and solve your own network exercises |

The Linux machine and the network bench are simulations written in JavaScript. No command reaches a real system or network.

Without an account, progress is saved only in the visitor's browser (`localStorage`). Logging in or signing up adds that progress to the account. Logging out removes it from the browser, so that people who share a computer do not mix.

## Run it

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests |

## Accounts

Accounts need the Django server from the `backend` branch. Start it on port 8000 next to `npm run dev`, which passes requests to `/api/` on to it. When no server answers at `/api/me/`, the site hides everything about accounts and works as before.

## Deploy it

Without accounts, upload `dist/` to any static host. Pages live behind the `#` in the address, so the host needs no redirect rules. If the site is not at the root of its domain, set the path when you build:

```bash
BASE_PATH=/cybercit/ npm run build
```

With accounts, Django and the site must share one address. Build with `BASE_PATH=/static/` and let Django serve `dist/` (its `FRONTEND_DIST` setting), or send `/api/` to Django from the web server that serves the site.

## Where things are

```
src/
├── Site.jsx              Header, footer, and which page to show
├── routes.js             The addresses of the pages
├── index.css, site.css   Colors, type, and the styles of the reading pages
├── pages/                One file for each page
├── components/           Bench drawing, terminal, desktop, file manager, icons
├── assets/topics/        The 3D picture of each topic
├── data/
│   ├── tracks.js         The topics and their lessons
│   ├── overviews.js      What you can do after each lesson, and what to read first
│   ├── notes/            The text of the lessons
│   ├── labs.js           The Linux labs and their checks
│   └── benchTasks.js     The network bench tasks and their goals
└── lib/
    ├── vm/               The simulated Linux machine
    ├── net/sim.js        The network simulator
    ├── net/exercise.js   Goals and checks of the exercises that people make
    ├── progress.js       Finished items, and what still has to be sent to the account
    ├── account.js        Who is logged in
    └── exercises.js      The exercises of an account
```

### Add a lesson

1. Add its title, summary and search words to the topic in `src/data/tracks.js`.
2. Add its sections to the topic's file in `src/data/notes/`. The helpers in `blocks.js` cover paragraphs, lists, tables, code and quizzes. End with a quiz.
3. Add its goals and the lessons to read first to `src/data/overviews.js`. The reading time is calculated.

### Add a lab

- **Linux:** add an entry to `LAB_GUIDES` in `src/data/labs.js`, and its id to `labs` of the topic in `tracks.js`. The tests run the commands that the lab shows and expect every check to pass.
- **Server rack:** add a task to `src/data/rackTasks.js`, and its solution to `tests/rack.test.js`.
- **Network bench:** add a task to `src/data/benchTasks.js`, and its solution to `tests/bench.test.js`.
