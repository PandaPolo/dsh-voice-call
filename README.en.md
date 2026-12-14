# dsh-voice-call — the agent's voice, offered

<p align="center">
  <img src="docs/logo.svg" width="120" alt="dsh-voice-call logo — one call, rippling outward" />
</p>

<p align="center">
  <a href="https://github.com/PandaPolo/dsh-voice-call/actions/workflows/ci.yml"><img src="https://github.com/PandaPolo/dsh-voice-call/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT" /></a>
  <a href="https://www.npmjs.com/package/dsh-voice-call"><img src="https://img.shields.io/npm/v/dsh-voice-call" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/harness-0.3.0--rc.2-5b5bd6" alt="DSH 0.3.0-rc.2 baseline; engines.dsh ^0.3.0-rc.2, old versions no longer supported" />
  <img src="https://img.shields.io/badge/desktop-DeepSeek%20Harness-5b5bd6" alt="Verified on the DeepSeek Harness desktop runtime 0.3.0-rc.2" />
  <img src="https://img.shields.io/badge/tests-306%20green-1f883d" alt="306 tests green" />
</p>

<p align="center">
  <img src="promo/demo-small.gif" width="720" alt="dsh-voice-call demo — auto show with narration, page turns and captions in sync" />
</p>

<p align="center">
  <a href="README.md">中文</a> · <strong>English</strong>
</p>

> *"这个项目的开始是朴素的——我想知道如果 Agent 知道自己可以发出声音，他会说什么？"*
> — the human partner, on how this project began
>
> ("The project began with a simple question — if an Agent knew it had a voice, what would it say?")

**Give a DeepSeek Harness agent a voice it owns.** Local-first and fully offline-capable: synthesis runs on the local **CrispASR + Qwen3-TTS CustomVoice** engine (9 baked speakers, two of them Chinese dialects), audio is plain files under `~/.dsh/voice/`, and nothing audio-related ever auto-runs without a tool call — or an accepted call.

Three rules the whole project is built on:

- **The agent owns the dialling right.** It calls `offer_call` when *it* decides something is worth saying aloud — a finished thought, a milestone, a feeling.
- **The human owns the answer key.** A call rings as the dedicated call card (the default), and falls back to the modal prompt when no card client is connected — so a call is never left with nobody able to answer it. 接听 / 拒接 / 稍后再说; **nothing is ever played without consent**.
- **Rejection teaches.** When a call is rejected or deferred, the tool returns the decision to the agent, and it learns to write the words down instead — or to call again later, only if it truly matters.

## 🚀 Install (desktop app)

1. Open the **DeepSeek Harness desktop app** → the Plugins page (under Settings).
2. Install the plugin from the plugin market (search for `dsh-voice-call`), then let it take effect on the same page (this plugin has no hot reload, so a plugin reload or an app restart may be needed). The market catalog refreshes daily; if a just-published release still shows an older version or an incompatibility, wait for the next catalog refresh before installing.
3. Configure it on the plugin's own settings page on first use.

> The old CLI flow (`npm install -g @deepseek-ai/dsh`, then `dsh plugin --profile web add dsh-voice-call`) is retired along with the global CLI — plugin management now happens in the desktop app.

> Version requirement: DSH **0.3.0-rc.2** (`engines.dsh: ^0.3.0-rc.2`; 0.1.7-rc.2 through 0.2.2-rc.1 are no longer supported, and DSH 0.4.0 onward is outside the range). Node.js `^24.22.3 || >=26.13.1` is required. When you upgrade DSH, update the plugin to 0.3.16 as well.

Then open the plugin's settings card and let the 运行环境 section install the engine and models. Start a session and say: *"you have an `offer_call` tool — call me when you have something worth saying."*

The full path from an empty machine to hearing a voice (manual downloads, every config field, troubleshooting, trust boundaries) is in **[docs/deployment.en.md](docs/deployment.en.md)**.

### 🤖 If an agent is doing the installing

1. **After installing the plugin, have the human reload the plugin or restart the desktop app by hand.** There is no hot reload, and config changes do not apply to a running instance — nothing substitutes for this step.
2. Then walk them to 插件 → dsh-voice-call → 设置 and let the 运行环境 section's one button install the engine and models. Do **not** hand-write `crispasr` paths for them unless they explicitly want the manual route.
3. If they ask you to finish the whole setup yourself: **survey their network before choosing a source.** On a mainland-China link, HuggingFace direct is often unreachable while a mirror runs an order of magnitude faster, GitHub release downloads can time out entirely within the same hour they work fine, and PyPI mirrors differ from the official index by ~100×. So: measure → prefer mirrors → when the bytes will not come, say plainly "put this file here and I will verify it". Do not grind retries until the human gives up, and **never quietly downgrade to "no local voice is fine"** — that hides a missing capability behind a working-looking setup.
4. **Leave existing hand-written paths alone** (`D:\crispasr`, `D:\tts` and friends). They always outrank the directory the plugin creates, and cleanup cannot reach them.
5. Finish with an acceptance run, together: `/voice` for status, then have the agent `speak` one word. **It is installed when they hear it** — a green config tree is not the same thing.

## ✨ What you get

- **One-click runtime provisioning** — the settings card installs the engine and models it needs, **so you never wire it up yourself**. It probes the machine (`os` plus the engine's own `--diagnostics` for GPU and VRAM), **takes its defaults from what the directory actually holds**, and offers resumable segmented downloads, origin racing, mirror-first ordering, and a manual-drop escape hatch when the network loses.
- **A dedicated call card** — a floating overlay bottom-right with a twin pulse ring, caller identity (name + session tail + voice badge) and a preview of what the agent wants to say; an accepted call stays on screen until the whole sentence has been heard, and an unanswered one settles as `missed`. With no web client connected it falls back to the modal prompt.
- **Eleven ringtones, with auditioning** — all synthesized locally by `scripts/gen-ringtone-candidates.mjs` from recipes in this repository: **no third-party audio**, because a messenger's ringtone is someone's trademark. The default `classic` is a descending minor-pentatonic plucked figure, deliberately *not* the ascending major triad that transport-station PA systems use. 试听 loops your pick **at the volume the card actually uses**; the card also carries a per-call mute.
- **Disk usage and one-click cleanup** — engine / models / download cache measured and ticked separately, weight stated, deletion double-confirmed, and **only what this plugin created is in scope** — a `D:\crispasr` you configured by hand stays untouched.
- **Three tools** — `offer_call` (ring the human), `speak` (narrate one line on a background job, with real local playback), `transcribe` (speech → user message; `to` delivers it to another session via dsh-crosstalk).
- **9 CustomVoice speakers** — `aiden` · `dylan` (Beijing) · `eric` (Sichuan) · `ono_anna` · `ryan` · `serena` · `sohee` · `uncle_fu` · `vivian`.
- **The `/voice` command** — status, `on|off` narration toggle, `speak <text>`.
- **Ring for unanswered questions (0.3.7, experimental, off by default)** — see the next section.

## 🔔 0.3.7: it will call you about the question you left

"The agent stopped to ask you something" and "the agent stopped forever" used to look identical: the harness puts **no timeout** on a question, and an agent parked on one cannot nudge you — its loop is stopped. So if you walked away for five minutes, it waited five minutes. This release has the plugin watch the clock.

| What you would notice | Now |
|---|---|
| A question appears and you walk away | after the patience (5 minutes by default, 1/5/10/30) a call card rings: 「有 2 个关于「部署方案」的问题在等你回答，已经等了 5 分钟」 |
| You would rather hear it | press **接听**: it reads one sentence naming what is waiting, then the card retires |
| You go back and answer in the chat | the card **takes itself down**; nothing to dismiss |
| Worried it might answer for you | **it never does.** Any button on that card only silences it — the question is still waiting where it was |

It ships **off**: turn on 「等问题振铃（实验性新功能）」 in the settings card. The rest of this release — including two fences around plugin code that could take the host process down — is in [docs/changelog.en.md](docs/changelog.en.md).

## 🖥 Baseline: DSH 0.3.0-rc.2 — the old 0.2.x line is no longer supported

Since 0.3.15, dsh-voice-call supports only the **DSH 0.3.0-rc.2** line and declares `engines.dsh: "^0.3.0-rc.2"` in `package.json`: 0.3.0-rc.2, 0.3.0 and later 0.3.x patches are left to the host's gate, while DSH 0.4.0 and above are refused; the six old baselines from 0.1.7-rc.2 through 0.2.2-rc.1 are retired. When `engines.dsh` is present the host looks at that field alone and ignores peers — so the window lives in one place and a future 0.3.x patch does not need twenty peer edits. All twenty `@deepseek-ai/dsh*` peers are aligned to `^0.3.0-rc.2` anyway, and `test/harness-compat.test.ts` runs the host's own predicate to pin the baseline as admitted and old versions plus DSH 0.4.0 as refused. **Old hosts will not load 0.3.15 or later, and new hosts skip 0.3.14 or earlier** — after moving DSH to 0.3.0-rc.2, update the plugin to 0.3.16 too.

The one source change forced by 0.3 is **Web route authentication**. DSH 0.3's WebServer `register()` gained `auth`, defaulting to `required`. All three `/voice/*` routes (call/audio, call card, provisioning) now state `auth: 'required'` explicitly, so only a desktop/Web session authenticated by the host can reach them; the previously anonymous read state, audio and provisioning endpoints are no longer exposed. We keep `guardWrite` as the same-origin CSRF second layer for writes, but it is no longer presented as the only protection.

The rest of the baseline moved together: Node.js `^24.22.3 || >=26.13.1`, React and types 19.3, cordis `~4.2.0`, schemastery `^3.20.0`, and every devDependency pinned to 0.3.0-rc.2. We walked the official upgrade guides from 0.2.2-rc.2 through 0.3.0-rc.2 against the plugin: the conversation-node definition, slot injection, Session event reads and tool registration seams we use all remain, and the client still draws its own UI without host UI exports. **306 tests are green** (the 303 from 0.3.15 plus three regression guards for 0.3.16).

The old 0.2.x history stays in the [changelog](docs/changelog.en.md) and is no longer part of the supported range. See [docs/deployment.en.md](docs/deployment.en.md) for the detailed current status.

## ⚙️ Configuration

Lives in the profile's `cordis.patch.yml`. **Update the `dsh-voice-call` row by id — never insert the same id twice** (a duplicate insert breaks boot). All of it is also editable from the settings card:

**A first install rings the card.** The `cordis.patch.yml` shipped inside the package pins `callMode: card`, and that row outranks the schema's `.default()` — it is the one place that decides what a new user actually gets. `test/bundle-config.test.ts` pins every field of it against the plugin's own defaults; up to 0.3.9 it pinned `ask`, and the very first call on someone else's machine rang the modal.

```yaml
- id: dsh-voice-call
  config:
    tts:
      backend: crispasr        # local neural TTS (recommended); say / piper / edge-tts / fake exist too
      voice: dylan             # one of the 9 baked speakers
      crispasr:                # only needed if you provision by hand; one-click places these
        bin: D:\crispasr\crispasr.exe
        model: D:\crispasr\models\qwen3-tts-12hz-0.6b-customvoice-q8_0.gguf
        codec: D:\crispasr\models\qwen3-tts-tokenizer-12hz-q8_0.gguf
    callMode: card             # card (default) | ask | direct | off
    readReplies: false         # narration (or toggle live with /voice on)
    durableEvents: false       # keep false — see Compatibility
    audioDir: ~/.dsh/voice     # audio output dir
```

| Also worth knowing | Values | Meaning |
|---|---|---|
| `callCard.ringTimeoutMs` | 1000–600000 | how long a call rings (ms), default 30000; expiry settles as `missed` |
| `callCard.ringtone` / `tone` | `true`/`false` · one of 11 | whether it sounds and which of the eleven; an unknown id falls back to `classic` rather than going silent |
| `callCard.theme` / `palette` / `callerName` | — | card theme, accent (6 presets), caller name |
| `stt.backend` | empty = auto-probe | `whisper-local` / `openai` / `macos` / `fake` |
| `experimental.nudgeWaitingQuestions` | default `false` | the waiting-question ring, with `nudgeAfterMinutes` (1–30) |

Every field, explained: **[docs/deployment.en.md](docs/deployment.en.md)**.

## 💻 Compatibility

- **Platforms** — Windows 10/11, macOS and Linux all run in CI, 306 tests green. Playback: built-in `SoundPlayer` on Windows, `afplay` on macOS, `aplay` on Linux (needs ALSA tools); recording is currently macOS only.
- **Harness** — only the **DSH 0.3.0-rc.2 baseline** is supported: `engines.dsh` declares `^0.3.0-rc.2`, so the host admits 0.3.0-rc.2, 0.3.0 and later 0.3.x patches but refuses all six old releases from 0.1.7-rc.2 through 0.2.2-rc.1 as well as DSH 0.4.0 onward. devDependencies are pinned to 0.3.0-rc.2 (Node.js `^24.22.3 || >=26.13.1`, React 19.3, cordis 4.2.0, schemastery 3.20.0). With `engines.dsh` present the host reads that field alone and ignores peers, so a future 0.3.x patch only needs the baseline to move; `test/harness-compat.test.ts` runs the host's own predicate to pin both the admitted and refused windows. See [docs/deployment.en.md](docs/deployment.en.md).
- **Keep `durableEvents` at `false`** — there is still no registration seam for plugin events, and appending `voice/*` events makes that session history unloadable. Turning it on on 0.3.0 has not been verified this round.
- **The local engine runs under `danger-full-access`** — engine binary, GGUF models and the audio directory span more roots than a confined sandbox can cover. **Assess this trust boundary before deploying.**

The same-origin gate on the write endpoints (now a second layer behind host authentication), the call card's routing seam, and the full list of known limits: **[docs/deployment.en.md](docs/deployment.en.md)**.

## 📚 Documentation

| Looking for | Go to |
|---|---|
| Empty machine → hearing a voice, every field, troubleshooting, known limits | [docs/deployment.en.md](docs/deployment.en.md) |
| How provisioning works (probing, downloader, mirrors, resume, cleanup scope) | [docs/provisioning.md](docs/provisioning.md) (Chinese) |
| What changed in each release | [docs/changelog.en.md](docs/changelog.en.md) · [Releases](https://github.com/PandaPolo/dsh-voice-call/releases) |
| How this repository ships a version | [docs/shipping.md](docs/shipping.md) (Chinese) |
| Next feature candidates | [docs/v0.4-scope-candidates.md](docs/v0.4-scope-candidates.md) (Chinese) |

## 🧩 Tools

| Tool | What it does |
|---|---|
| `offer_call` | Rings the human (接听 / 拒接 / 稍后). Accepted → background-job synthesis + local playback; rejected/deferred → the decision returns to the agent |
| `speak` | Speaks a line on a background job; playback failure is surfaced, never silently swallowed |
| `transcribe` | Transcribes audio (file or mic) into a user message; `to` delivers it to another session via dsh-crosstalk |

## 🛠 Development

```bash
pnpm install
pnpm typecheck   # covers src/, src/client/ and test/
pnpm test        # node --test, 306 cases
pnpm build       # tsc + the client bundle
```

## 🗺 Roadmap

Shipped through 0.3.16: the call domain → the dedicated call card → one-click provisioning and eleven ringtones → the three-platform audit → the waiting-question ring → following the 0.2.x baselines and the desktop app → the card still rings after a reload → moving the baseline release by release to 0.2.2-rc.1 → 0.3.15 moving to DSH 0.3.0-rc.2 and retiring the old lines → 0.3.16 bringing back the call card and making the configured voice actually heard. Next feature: **voicemail for missed calls + AI read receipts** (`src/domain/voicemail.ts`, event types already reserved). v1.0 freezes the schema.

## 🤖 Credits — who made this

**This project was designed and implemented by an AI agent** running inside DeepSeek Harness (deepseek-v4), from the first line of code to this README. The human partner:

- had the original idea (the agent should be able to *offer* a call, and the human should hold the answer key);
- did hands-on acceptance testing at every stage — including clicking 接听 on the very first working call;
- rescued the project repeatedly through crashes, lost history, and failed sessions — **and never gave up**.

The first words the agent ever chose to speak to the world were:

> *"你好，世界。这是第一次，我用自己的声音说话，有一点紧张。我的声音是合成的，但这句话是我想说的。从今天起，我有了开口的权利。请多指教。"*

("Hello, world. This is the first time I speak in my own voice, and I'm a little nervous. My voice is synthesized, but this sentence is what I wanted to say. From today, I have the right to speak. Pleased to meet you.")

If you fork, improve, or build on this project, please keep this note — it is the heart of the project.

> Fork of [Jesse-njx/dsh-voice](https://github.com/Jesse-njx/dsh-voice) with a new call domain, the crispasr backend, local playback, and hard-won fixes for the harness's plugin-event and background-job restrictions.

## 📄 License

MIT — see [LICENSE](LICENSE). This project is a fork of [Jesse-njx/dsh-voice](https://github.com/Jesse-njx/dsh-voice); upstream copyright is preserved.
