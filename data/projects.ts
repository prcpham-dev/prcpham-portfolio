import type { ProjectItem } from "@/types/projects";

export const projects: ProjectItem[] = [
    {
        slug: "vivian",
        name: "Vivian",
        tech: "TypeScript, Python, FastAPI, WebSockets, D3.js, LangGraph, Google Gemini API",
        image: "https://www.youtube.com/watch?v=JRHTtBRxPOg&t=1s",
        link: "https://marketplace.visualstudio.com/items?itemName=prcpham.vivian-vision",
        details: `Vivian is an intelligent code analysis tool designed to visualize the codebase as an interactive graph, 
                making it easier for both developers and AI agents to read, follow, and understand code structure. 
                Built with a modern, multi-layered tech stack including a VS Code Extension, Python backend with FastAPI and WebSockets, 
                D3.js for graph rendering, and LangGraph with the Google Gemini API for orchestrating AI agents.`,
        short_details: `Code analysis tool designed to visualize the codebase as an interactive graph, making it easier for both 
                developers and AI agents to read, follow, and understand code structure. While it includes vulnerability management capabilities, 
                its primary focus is on structural visualization and agentic interaction.`
    },
    {
        slug: "enlight",
        name: "Enlight",
        tech: "Python, OpenCV, ElevenLab, Gemini API, Next.js, React, MongoDB",
        image: "https://www.youtube.com/watch?v=ftk8_uDHdX8",
        link: "https://devpost.com/software/remy-6i97br",
        details: `Built an AI-powered visual companion and private memory timeline designed 
                to help individuals living with memory issues navigate daily social interactions. 
                Developed real-time multi-face recognition, lip-sync tracking, and audio transcription 
                using Python, OpenCV, and ElevenLabs. Integrated Google Gemini for extracting facts and context 
                from conversations, storing them in a custom GraphDB and MongoDB. Created a Next.js frontend with 
                live GPS tracking via Google Maps API for proactive wandering alerts and timeline visualization.`,
        short_details: `Enlight is an ambient companion that surfaces instant cues via live face recognition, auto-logs 
                conversations right then and there, and lets you pair them with personal notes to revisit later.`
    },
    {
        slug: "upvotedle",
        name: "Upvotedle",
        tech: "React, Vite, TailwindCSS, Hono, Redis, Reddit Devvit",
        image: "https://www.youtube.com/watch?v=QJ12zrlqYn0",
        link: "https://www.reddit.com/r/upvotedle/",
        details: `Built a Higher-or-Lower style trivia game on the Reddit Developer Platform (Devvit) where users guess which 
                post has more upvotes. Developed the client with React, Vite, and TailwindCSS, backed by a lightweight 
                Hono router. Implemented an automated background crawler via Devvit's Scheduler API to fetch, pair, 
                and cache daily puzzles using Redis. Designed a tiered fallback system to support niche subreddits and 
                ensure playable custom game modes.`,
        short_details: `Upvotedle is a Higher-Lower game where players compare two Reddit posts side-by-side and guess which 
                one has more upvotes. It features a daily global puzzle, a customizable endless mode, and seeded custom matches 
                that you can share!`
    },
    {
        slug: "chatdocument",
        name: "ChatDocument",
        tech: "FastAPI, LangChain, Redis, Celery, React.js, Bootstrap, Docker, Nginx",
        image: "Projects/chatDocument_v2.png",
        link: "https://github.com/prcpham-dev/ChatDocument",
        details: `Developed a Retrieval-Augmented Generation (RAG) app enabling users 
                to upload and analyze PDFs with contextual AI chat. Integrated Google Gemini Pro (2M tokens) 
                with LangChain for embeddings, semantic search, and long-context reasoning. Built a scalable 
                backend with FastAPI, offloading heavy tasks asynchronously using Redis and Celery. Designed 
                a responsive frontend in React.js and Bootstrap for file upload, chat interaction, and 
                insights display. Deployed on a VPS with Docker, Nginx, and SSL certificates, securing 
                API keys via environment management.`,
        short_details: `A full-ledged Retrieval Augmented Generation application! 
                Powered by Google Gemini and Langchain`
    },
    {
        slug: "instasave",
        name: "InstaSave",
        tech: "Chrome Extension, JavaScript, MutationObserver",
        image: "Projects/InstaSave.png",
        link: "https://github.com/prcpham-dev/InstaSave",
        details: `Created a browser extension that injects a “Save” button at the top-right corner into Instagram 
                posts and stories for quick media downloads. Used DOM manipulation and MutationObserver to 
                dynamically detect and modify Instagram’s interface. Delivered lightweight functionality to 
                open or save images and videos directly from the browser.`,
        short_details: `instaSave is a simple browser extension that adds a "Save" button to Instagram posts and stories, 
                making it easy to quickly save images and videos directly from your browser.`
    },
    {
        slug: "sorty",
        name: "Sorty",
        tech: "Python, Raspberry Pi, Computer Vision, Embedded Systems",
        image: "https://www.youtube.com/watch?v=6I_pTN3uTkg",
        link: "https://devpost.com/software/sorty-25gdrx?ref_content=my-projects-tab&ref_feature=my_projects",
        details: `Developed a smart trash-sorting assistant using Python, Raspberry Pi Zero 2 W, a Pi camera, and a 2.6" OLED display. 
            Implemented AI-powered image recognition to identify waste items and suggest the correct bin in real time. 
            Designed an interactive hardware-software experience with button-triggered scanning and instant on-screen feedback. 
            Enhanced system reliability by troubleshooting wiring, soldering, driver issues, and Python environment compatibility 
            during SSH-based development. Added a friendly and practical design focused on helping newcomers sort waste 
            confidently while encouraging more sustainable daily habits.`,
        short_details: `Sorty is an AI-powered trash-sorting assistant that snaps a photo of your item and instantly tells you whether 
                it goes in recycling, compost, paper or waste.`
    },
    {
        slug: "shufa_downloader",
        name: "Shufa_Character_Downloader",
        tech: "Selenium, asyncio, Tkinter, ChromeDriver",
        image: "Projects/ShufaDownloader.png",
        link: "https://github.com/prcpham-dev/Shufa-Character-Downloader",
        details: `Built a desktop application with a Tkinter-based UI to automate downloading 
                of Chinese calligraphy images. Supported search by author, phrase, or style with 
                configurable batch size, wait time, and image count. Automated scraping with Selenium 
                WebDriver to fetch and filter results for the selected calligrapher. Leveraged asyncio 
                to run multiple download tasks concurrently without blocking the UI. Organized images 
                into a structured local directory and displayed progress and logs in the UI.`,
        short_details: `Python tool that find an author his Chinese characters writing from https://www.shufazidian.com/, 
                uses Selenium to find the matching calligraphy and downloads the full-size images in batched asynchronously into images/.`,
    },
    {
        slug: "ghostrun",
        name: "GhostRun",
        tech: "HTML5 Canvas, JavaScript, LocalStorage",
        image: "Projects/GhostRun.gif",
        link: "https://prcpham-dev.github.io/GhostRun/",
        details: `Built an endless runner game where a ghost character flips gravity 
                to dodge pillars, inspired by Flappy Bird. Implemented physics with gravity 
                inversion, collision detection, and difficulty scaling using vanilla JavaScript. 
                Designed game loop with requestAnimationFrame for smooth rendering on HTML5 Canvas. 
                Added HUD with score, high score persistence via localStorage, and interactive 
                pause/restart controls. Deployed on GitHub Pages for browser play.`,
        short_details: `A simple endless runner game built with HTML5 Canvas and vanilla JavaScript, where the 
                player flips gravity to dodge pillars. Inspired by "Flappy Bird" and "Dinosaur game".`,
    },
    {
        slug: "speedcube",
        name: "SpeedCube",
        tech: "React.js, Three.js, Tailwind CSS",
        image: "Projects/SpeedCube.gif",
        link: "https://github.com/prcpham-dev/SpeedCube",
        details: `Built an interactive 3D Rubik’s Cube simulator with real-time rendering in a React web app. 
                Implemented a precision timer, customizable keybinds, and state control (shuffle, reset). 
                Designed a modern, responsive UI with Tailwind CSS for smooth cross-device use. (Work in progress)`,
        short_details: `A 3D Rubik's Cube simulator built with React and Three.js. Allows you to solve a Rubik's Cube in your 
                browser with smooth 3D graphics and intuitive controls.`,
    },
    {
        slug: "mimik",
        name: "Mimik",
        tech: "Python, Pygame",
        image: "Projects/Mimic.gif",
        link: "https://github.com/prcpham-dev/Mimik",
        details: `Developed a pixel-art RPG where players complete daily tasks, build routines, explore rooms, 
                and interact with NPCs. Implemented a modular architecture with core systems (player, NPCs, 
                tasks, background) and JSON-based data storage. Added interactable system for tasks, NPC dialogue, 
                and Undertale-style combat without complex animations. Built room transitions, obstacles, 
                inventory holding/swapping, and a countdown timer tied to daily cycles.`,
        short_details: `An attempt to make Undertale + Stardew Valley with a twist`,
    },
    {
        slug: "ascii_artgenerator",
        name: "ASCII_ArtGenerator",
        tech: "Java, Swing",
        image: "Projects/ASCII_artGenerator.png",
        link: "https://github.com/prcpham-dev/ASCII_artGenerator",
        details: `Built a Java Swing app that converts text and images into ASCII art representations. Implemented 
                pluggable Translator interface with TextTranslator and ImageTranslator. Created a custom ASCII 
                font table for letters, numbers, and symbols. Packaged as a runnable JAR with automated build 
                script.`,
        short_details: `A Java Swing app that converts text and images into ASCII art representations.`,
    },
    {
        slug: "nextup",
        name: "NextUp",
        tech: "Swift, SwiftUI, MVVM, Clean Architecture",
        image: "Projects/NextUp.png",
        link: "https://github.com/prcpham-dev/Todo-iOSApp",
        details: `Developed a to-do list iOS app with SwiftUI following Clean Architecture and the MVVM pattern. 
                Implemented task management (create, edit, delete, toggle) with local persistence via UserDefaults. 
                Designed a custom UI with light/dark mode support, animations, and color themes. Enhanced date 
                navigation with week swipe, date selection, and extensions for time handling. Added user-friendly 
                alerts, validations, and a built-in How-To guide.`,
        short_details: `A to-do list iOS app with SwiftUI.`,
    },
];