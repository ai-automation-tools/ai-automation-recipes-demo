---
title: "Cool Websites — December 18, 2026"
date: 2026-12-18
type: cool-websites
site_count: 35
categories: [Security & Privacy, OSINT & Investigation, Cyber / Hacking Tools, 3D Modeling & Printing, IT & Sysadmin Tools, Video & Image Tools, Developer Tools, Windows Software, Open Source Software, Productivity & Collaboration, Learning & Reference, Fun / Weird Internet]
tags: [cool-websites, web, tools, security, privacy, 3d-printing]
model: claude (claude --print, built-in WebSearch)
cover_image_model: codex gpt-image-2
cover_image_prompt: "A wide cinematic scene of a glowing wireframe globe floating off-center to the right, ringed by orbiting arcs of light and a web of luminous network nodes linked by thin connection lines. On the left, a cascade of abstract glowing rectangular panels of different sizes drift in layered depth, each a blank soft-lit slab with no markings. Sleek modern dark hacker-tech digital illustration. Palette: near-black background, neon green and cyan glow, off-white highlights. Low-angle composition with a strong diagonal flow of light from lower left to the globe, generous dark negative space at the top, volumetric haze. Mood: curious, electric, nocturnal. STRICT: no text, letters, words, numbers, captions, titles, labels, banners, credits, stat blocks, logos, watermarks, signatures, UI chrome, browser windows, address bars, icons or borders anywhere in the image."
---

# Cool Websites — December 18, 2026

> A fresh batch of 35 hand-picked corners of the internet, from a zero-knowledge pastebin to a driving simulator that plays local radio.

## 🔐 Security & Privacy

### [PrivateBin](https://privatebin.info)
A self-hostable pastebin that encrypts in your browser, so the server never sees what you pasted. Set a burn-after-reading flag and the link dies on first view.

### [Send (vis.ee)](https://send.vis.ee)
Firefox Send died in 2020; this community fork carries on. Files are encrypted before upload, and the link expires after a set time or download count.

### [BentoPDF](https://www.bentopdf.com)
Merge, split, compress and edit PDFs without uploading them anywhere. Everything runs client-side, which matters when the PDF is a contract.

## 🕵️ OSINT & Investigation

### [Mapillary](https://www.mapillary.com)
Crowdsourced street-level photos, often in places Google's cars never reached. Investigators use it to confirm where a photo was taken by matching signs, curbs and utility poles.

### [Light Pollution Map](https://www.lightpollutionmap.info)
Overlays satellite night-light data on a world map. Handy for stargazing, and also for sanity-checking a claimed location in a nighttime photo.

### [USAspending.gov](https://www.usaspending.gov)
Search where US federal money went, down to individual contracts and recipients. Follow a company's government awards without filing a single records request.

## 💀 Cyber / Hacking Tools

### [GTFOBins](https://gtfobins.github.io)
A curated list of ordinary Unix binaries that can be bent into shell escapes, file reads or privilege escalation. Look up `find` or `vim` and get the exact one-liner.

### [Exploit Education](https://exploit.education)
Free VMs with deliberately broken programs, from basic stack overflows up to heap and format-string bugs. Slow and methodical, which suits learning memory corruption.

## 🧊 3D Modeling & Printing

### [Online 3D Viewer](https://3dviewer.net)
Drop in an STL, OBJ, STEP or a dozen other formats and spin it around. Files stay in your browser, so you can inspect a sketchy download without uploading it.

### [build123d](https://github.com/gumyr/build123d)
Python library for parametric CAD on top of OpenCascade. You write sketches and solids as ordinary code, then export STEP or STL for the printer.

### [Fidget](https://github.com/mkeeter/fidget)
Matt Keeter's Rust library for implicit-surface modelling, built to render and mesh math-defined shapes very quickly. A good look at what comes after OpenSCAD.

### [Spoolman](https://github.com/Donkie/Spoolman)
Self-hosted inventory for filament spools that tracks what's left on each one. It plugs into Klipper through Moonraker, so prints deduct their usage automatically.

## 🛠️ IT & Sysadmin Tools

### [badssl.com](https://badssl.com)
Subdomains that each serve a different broken TLS setup: expired, self-signed, wrong host, weak cipher. Point a client at them to see whether it really rejects bad certificates.

### [Uptime.is](https://uptime.is)
Type a target like 99.9% and see how many minutes of downtime per month that actually allows. Sobering the first time you check "five nines."

### [ASCIIFlow](https://asciiflow.com)
Draw boxes and arrows in the browser, then paste them as plain text into code comments or a README. No image to go stale.

## 🎬 Video & Image Tools

### [cobalt](https://cobalt.tools)
Paste a link from a social platform and get the media file back. No ads, no account, no tracking pop-ups, which is rarer than it should be.

### [Upscayl](https://upscayl.org)
Free desktop app that enlarges low-res images with AI models running on your own GPU. Nothing leaves your machine, and you can pick the model per image.

### [LosslessCut](https://github.com/mifi/lossless-cut)
Trims and rearranges video without re-encoding, so cutting a two-hour recording takes seconds and loses no quality. It's the right tool when you only need to chop the ends.

## 💻 Developer Tools

### [Sqlime](https://sqlime.org)
An SQLite playground that runs in the page. Paste a schema, run queries, share the whole thing as a link for a bug report.

### [PocketBase](https://pocketbase.io)
A backend with database, auth, file storage and an admin UI, shipped as one executable. Download it, run it, and your prototype has an API.

### [gitignore.io](https://www.toptal.com/developers/gitignore)
Pick your languages and editors and it generates a combined `.gitignore`. Small, old, and still faster than writing one from memory.

## 🪟 Windows Software

### [winstall](https://winstall.app)
A browsable front end for the winget package repository. Tick the apps you want and it builds a single command, which makes setting up a fresh PC much less tedious.

### [Sysinternals](https://learn.microsoft.com/en-us/sysinternals/)
Microsoft's long-running suite of diagnostic utilities: Process Explorer, Autoruns, Process Monitor. When something on Windows misbehaves and Task Manager can't say why, start here.

## 🧰 Open Source Software

### [selfh.st](https://selfh.st)
A weekly newsletter and directory covering self-hosted apps and their releases. It's the quickest way to find out what's new before the next weekend project.

### [Karakeep](https://github.com/karakeep-app/karakeep)
Self-hosted bookmark manager that saves links, notes and images, then tags and summarizes them with an AI model you choose. It was called Hoarder until recently.

### [Uptime Kuma](https://uptime.kuma.pet)
Self-hosted monitoring with a pleasant dashboard. It pings sites, ports and containers, then sends alerts to nearly any chat app.

## 🤝 Productivity & Collaboration

### [Crab Fit](https://crab.fit)
Create an event, send the link, and everyone paints the times they're free. No accounts, and the overlap shows up as a heat map.

### [LocalSend](https://localsend.org)
AirDrop for every platform. Devices on the same Wi-Fi find each other and transfer files directly, with no cloud in between.

### [FilePizza](https://file.pizza)
Peer-to-peer file transfer in the browser over WebRTC. The file streams straight from your tab to theirs, so you have to keep it open until they finish.

## 📚 Learning & Reference

### [NandGame](https://nandgame.com)
You start with a single NAND gate and build upward through adders, memory and finally a working CPU. Each level is a small puzzle, and by the end you understand the machine.

### [Crafting Interpreters](https://craftinginterpreters.com)
Bob Nystrom's free online book walks through building two complete interpreters for one language. The diagrams and jokes carry it a long way.

### [Beej's Guides](https://beej.us/guide/)
Plainspoken free guides to network programming in C, plus C itself, IPC and more. The socket one has been the answer to "how does this actually work" for decades.

## 🎲 Fun / Weird Internet

### [Drive From Home](https://drivenlisten.com)
Pick one of 1,000+ cities and virtually cruise its streets while local FM radio plays. Oddly calming, and a good way to hear what Lagos sounds like on a Tuesday.

### [Strudel](https://strudel.cc)
Live-code music in the browser with a JavaScript port of the Tidal Cycles pattern language. Type a few lines, hear a beat, edit while it plays.

### [BeepBox](https://www.beepbox.co)
A tiny chiptune sequencer that stores the entire song in the URL. Click in some notes and you have a shareable tune with no file to host.

---

*35 sites this week. Found something broken or have a site to suggest? Reply to the email.*
