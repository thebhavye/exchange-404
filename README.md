# Exchange 404: the night operator's switchboard

**Live:** https://thebhavye.github.io/exchange-404/ · **Try a broken link:** https://thebhavye.github.io/exchange-404/abuot · **60-second demo:** https://thebhavye.github.io/exchange-404/demo.webm

![The Exchange 404 switchboard: a lost caller patched through to the About line](screenshot.png)

**World:** Old Computer · **Event:** haX.baby 404 Hackathon

A missing page shouldn't feel like a dead end. It should feel like a wrong number. Exchange 404 is a made-up 1970s telephone exchange. When you reach an address that doesn't exist, the server returns a real **HTTP 404** and puts your call on the switchboard:

1. **Answer the ringing jack.** Your broken URL is the incoming call.
2. **Margery, the night operator, guesses who you meant.** She fuzzy-matches the broken URL against the lines in service. `/abuot` lights up **ABOUT**, and `/old/blog/2019/post` lights up **OPERATOR'S LOG**.
3. **Patch a cord into a line.** A red cord swings across the board, the lamps go green, and you pick up the receiver to reach a real page.

A plain-language "This page doesn't exist" box with a **Take me home** link sits above the board. It works with JavaScript off, with zero history, and before any interaction.

### For judges: 60-second tour
1. Visit any made-up URL. A real **HTTP 404** comes back.
2. Click **Answer the call** in the big banner (sound on). A random weird caller speaks, then Margery.
3. Click the glowing line, then **Pick up the receiver**. You land on the page you meant.
4. Open **🗺️ Things to find** on the page: 10 hidden things, such as dialing 404, 411 or 61, eavesdropping, hold music and talking to Margery.

## Side quests
- **It knows the way back:** the page suggests where you probably meant to go (Levenshtein matching on URL segments).
- **Sound, with a mute:** rings, relay clicks and busy tones are made with Web Audio, with no audio files. Sound is on by default but stays silent until your first click or key press. The mute button is always visible and remembers your choice.
- **A secret for the curious:** dial extension `404` to open the operator's dead-letter drawer. Dial `411` for directory assistance and `0` for the operator. Unknown numbers get a busy signal.
- **Margery speaks:** her lines are read aloud with the browser's built-in speech synthesis (Web Speech API) in English, Hindi or Spanish, with on-screen text as captions. Speech only starts after your first click, and the mute button stops it.
- **Weird callers:** each visit a different lost soul is on the line, with their own synthesized voice and sound effects: the ghost of a deleted page, a dial-up modem from 1998, a very small goat, a laid-off cookie banner, your Back button, a heavy breather and a pigeon.
- **Talk back:** press 🎙️ and say "about", "home", "directory", "log" or "secret" (Web Speech recognition, Chrome and Edge only, microphone used only while the button is red). Every other browser can still click.
- **Crossed lines:** "Listen in on line 9" lets you overhear other lost callers (and one drifts in on its own).
- **Hold music:** "Put me on hold" plays an original tune made in the browser, with Margery's hold announcements.
- **An impatient operator:** sit idle and Margery starts filing her nails. Click her name tag for one-liners.
- **Surprises on the third visit:** Margery greets you by time of day and remembers how often you've been lost (visits 2, 3+ and 9+ each get new lines).
- **Guestbook of the lost:** a corkboard where you pin a note for the next lost caller (stored on this device, with a basic kindness filter). The secret drawer also lists the lost numbers you rang.
- **Works offline:** a service worker (`sw.js`) caches the site. It always tries the network first, so the live 404 status is never masked. With no connection, known pages come from the cache and any unknown address shows the switchboard.
- **Lost in three languages:** English, हिन्दी and Español. The choice is remembered.

## Accessibility
- **Keyboard:** every jack is a `<button>`, so Tab and Enter work throughout. After you answer, focus moves to the suggested line, and after you connect, it moves to the "Pick up the receiver" link. You can also dial a line number (1–4), and the number keys work the rotary dial.
- **Screen readers:** Margery's full sentence is announced once through a hidden live region, so the typewriter effect isn't read letter by letter. The page language changes with the language picker.
- **Reduced motion:** `prefers-reduced-motion` turns off the lamp blinking, the typewriter text and the cord animation.
- **Small screens:** at 360px the board becomes a single column and the cords are hidden (the lamps still show the connection).
- **Speed:** no frameworks, fonts, images or third-party requests. The 404 page plus its CSS and JS is about 66 KB uncompressed, with no images.

## Stack and 404 routing
This is a plain static site: HTML, CSS and vanilla JS, with no build step.

| File | Role |
|---|---|
| `404.html` | The switchboard. The host serves it with status **404** for any missing path, top-level or nested. |
| `sw.js` | Offline support (network-first, cached fallback). |
| `quests.js` | The "Things to find" checklist and the +61 Australia transfer. |
| `extras.js` | Crossed lines, hold music, idle and one-liner jokes. |
| `switch.js` | The interaction, fuzzy matching, sound, i18n and secret. |
| `index.html`, `about/`, `directory/`, `operators-log/` | The real "lines in service". |

**GitHub Pages** automatically serves `404.html` with HTTP 404 for every unknown path under the site. Assets use a `<base href="/exchange-404/">` tag, so CSS and JS still load on nested paths like `/a/b/c`.

**Other hosts:** to deploy at a domain root (Netlify or Cloudflare Pages, which also serve `404.html` with status 404), change the `<base href>` in each HTML file to `/`.

### Verify
```sh
curl -I https://thebhavye.github.io/exchange-404/ghost        # HTTP/2 404
curl -I https://thebhavye.github.io/exchange-404/deep/lost/page  # HTTP/2 404
```

## Run locally
```sh
node serve.js   # http://localhost:8404/exchange-404/  (mimics GitHub Pages 404 handling)
```

## AI disclosure and credits
- **Claude (Anthropic) via Claude Code:** helped with concept brainstorming, writing the HTML/CSS/JS, the README and the local 404 test server. The team reviewed and directed the work.
- **Third-party assets:** none. There are no external fonts, images, libraries or audio files, and all sounds are made in the browser.
- Bellwether Telephone Co. and Margery Okafor are fictional.
