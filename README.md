    # CyberCIT

    CyberCIT is a browser-based learning platform for networking and cybersecurity. Students read short lessons and practice in labs that are checked by automated test cases. Instructors get ready-made coursework that runs in any school browser, with no virtual machines or lab setup.

    This repository contains the web front end, built with React and Vite.

    ## Project status

    CyberCIT is in early development. The following pages are built:

    | Page | Path | Notes |
    | --- | --- | --- |
    | Landing page | `/` | Overview, curriculum, how it works, student and instructor sections |
    | Log in | `/login` | Email and password form with validation. Sign-in is simulated. |
    | Sign up | `/signup` | Account form with validation. Account creation is simulated. |

    There is no backend yet. The log in and sign up forms check input in the browser and show a success screen, but no account is created or checked and no data is sent. Sign-in with Google is shown but not connected.

    The student workspace, the labs and the quiz builder are planned and not yet built. Links to them currently point to sections of the landing page.

    ## Curriculum

    The course is organized into six units. Unit 1 has 15 lessons and the other units have two each. Every unit has two auto-graded labs.

    | Unit | Topic |
    | --- | --- |
    | 1 | Networking Foundations and Subnetting |
    | 2 | Information Security and Applied Cryptography |
    | 3 | Governance, Risk and Compliance |
    | 4 | SOC Operations and Log Triage |
    | 5 | Ethical Hacking and Application Security |
    | 6 | Cloud Security and Zero Trust |

    The full unit content, including lessons, labs and point values, is defined in `src/data/curriculum.js`. The Unit 1 lessons and the topics under them are in `src/data/networkingLessons.js`.

    ## Tech stack

    - [React 19](https://react.dev)
    - [Vite 8](https://vite.dev)
    - Plain CSS, with design tokens defined in `src/index.css`
    - ESLint

    ## Getting started

    ### Requirements

    - Node.js 20.19+ or 22.12+
    - npm

    ### Installation

    ```bash
    git clone https://github.com/Jaex10x/CyberCIT.git
    cd CyberCIT
    npm install
    ```

    ### Running locally

    ```bash
    npm run dev
    ```

    The development server prints the local address, usually `http://localhost:5173`.

    ### Scripts

    | Command | Description |
    | --- | --- |
    | `npm run dev` | Start the development server with hot reload |
    | `npm run build` | Build for production into `dist/` |
    | `npm run preview` | Serve the production build locally |
    | `npm run lint` | Run ESLint on the project |
    | `npm test` | Run the tests for the lab machine and lab checks |

    ## Project structure

    ```
    src/
    ├── main.jsx             Entry point; chooses the page from the URL path
    ├── App.jsx              Landing page layout
    ├── App.css              Landing page and shared component styles
    ├── index.css            Design tokens (colors, spacing, shadows) and base styles
    ├── components/          Landing page sections and shared UI
    │   ├── Navbar.jsx
    │   ├── Hero.jsx
    │   ├── SubnetLab.jsx    Static preview of a lab run, shown in the hero
    │   ├── Stats.jsx
    │   ├── HowItWorks.jsx
    │   ├── Curriculum.jsx
    │   ├── Audience.jsx
    │   ├── Footer.jsx
    │   ├── AuthParts.jsx    Pieces shared by the log in and sign up pages
    │   ├── Icon.jsx
    │   └── Logo.jsx
    ├── loginPage/           Log in page and the shared form styles
    ├── signupPage/          Sign up page
    ├── data/
    │   ├── site.jsx         Navigation links, routes and landing page copy
    │   └── curriculum.js    Six-unit course content
    ├── lib/
    │   └── subnet.js        IPv4 subnet calculations and grading messages
    └── assets/              Images
    ```

    ### Routing

    The app does not use a router yet. `src/main.jsx` reads `window.location.pathname` and renders the landing page, the log in page or the sign up page. The Vite development server returns `index.html` for unknown paths, so `/login` and `/signup` work locally. When deploying, configure the host to serve `index.html` for these paths.
