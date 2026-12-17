# my-puppetcast

**An AI skill with its own animation engine.** It makes cartoon story videos from a script and a voice, in your brand. Free and open source.

- **The skill** (`SKILL.md` and `references/`) tells your AI how to make a video step by step: script, voice, drawing, sound, render. You decide, it works.
- **The engine** (`templates/` and `scripts/`) draws every picture in code with React, SVG and [Remotion](https://www.remotion.dev), and makes the voice, lips and
  sound. It also works without an AI, if you write the scenes yourself.

> **You need an AI coding tool that can run commands**, like Claude, Codex or Gemini CLI. It does not work in a plain chatbot, because it has to run code.

Made by [Mario-net](https://github.com/John-Maricool), **built on top of [puppetcast](https://github.com/rkstory1/puppetcast)** by rkstory1. Thank you!

## What it adds to puppetcast

| | puppetcast | my-puppetcast |
|---|---|---|
| People | storybook characters from the past | those, plus modern people with fingers, true side views, and new walk and run cycles |
| Talking | the mouth opens and closes | lips follow the real sounds of the words |
| Places | sea, storm, old towns | those, plus a city street in four moods, a bedroom, and cars and a minibus at true scale |
| Your brand | one fixed look | one file: colours, logo, fonts, title and subtitle style, street signs, cast, closing line |
| Voice | your recording or ElevenLabs | those, plus a free computer voice, which can be blended with your own |
| Your AI | Claude Code | Claude Code, Codex, Gemini CLI, Copilot, Cursor and others |

From puppetcast itself: the idea, the step by step way of working, 9:16 and 16:9 from one film, 1080p and 4K, acting, weather, word timing and sound effects.

## Install it in your AI

### On your computer
```
git clone https://github.com/John-Maricool/marionet-puppetcast.git
cd marionet-puppetcast
```
Then run the line for your AI:

| Your AI | Run | Where it goes |
|---|---|---|
| Claude Code | `bash install.sh claude` | `~/.claude/skills/` |
| OpenAI Codex (app, terminal or editor) | `bash install.sh codex` | `~/.agents/skills/` |
| Gemini CLI | `bash install.sh gemini` | `~/.gemini/skills/` |
| GitHub Copilot (VS Code, Visual Studio, terminal) | `bash install.sh copilot` | `~/.copilot/skills/` |
| Cursor | `bash install.sh cursor` | `~/.cursor/skills/` |
| Several of these | `bash install.sh all` | `~/.claude/skills/` and `~/.agents/skills/` |
| Another AI with skills | `bash install.sh /its/skills/folder` | the folder its help page names |

Then start the AI again. Add `--project` to install it only in the folder you are standing in. On Windows, use a WSL terminal, and an AI that
runs inside WSL. By hand: copy the whole folder, not only `SKILL.md`, into the folder in the table, and name it `my-puppetcast`.

### In the Claude app (web or desktop)
Make the upload file with `bash install.sh zip`. Turn on code execution in the settings. Then **Customize > Skills > + > Create skill > Upload a skill**, and choose `my-puppetcast.zip`.

### In ChatGPT
Skills are there for some plans. Look in **Plugins > Skills > Add > Upload from your computer** and choose the same `my-puppetcast.zip`. The setup downloads
its tools from the internet, and a chat may not be allowed to. If it fails there, use Codex on your computer.

### An AI without skills
If it can open files and run commands, put the folder anywhere and tell it:

> Read `SKILL.md` in the folder `/path/to/my-puppetcast` and follow it step by step. First set up my brand, then make a video about ...

`AGENTS.md` says the same for tools that look for that file.

### Does it work?
Ask: **"Which skills do you have?"** You should see `my-puppetcast`. If not, start the AI again, and check that
`my-puppetcast/SKILL.md` is directly inside the skills folder, not one folder deeper.

Tested from start to finish with Claude. The others read the same open format ([Agent Skills](https://agentskills.io)); their folders were
checked in each maker's own guide on 17 December 2026 and can change.

## Start
1. Say: **set up my brand**. The AI asks a few questions and shows you a picture of it.
2. Say: **make a video about ...**

Needs macOS or Linux (Windows through WSL), about 3 GB of free space, and Node 20, Python and ffmpeg. The AI checks this, installs what is missing
and asks first. To check it yourself: `bash scripts/setup.sh check`.

## Update
`git pull`, then run the same install line again. Your brands (`~/.puppetcast/brands`) and videos (`~/puppetcast-videos`) stay as they are.

## Voices
Copy only your own voice, or one whose owner has clearly agreed. Never a public figure's.

## Licence
[MIT](LICENSE): use it, change it, share it, sell the videos you make with it. Keep the two licence files. puppetcast's own notice is in
`LICENSE-puppetcast.txt`. Parts by other people have their own licences, listed in `THIRD-PARTY.md`: **companies with more than 3 people need a
Remotion licence.**
