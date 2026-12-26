# How Bolo English is designed

Bolo means "speak". This app helps people who think in Hindi say it in English: homemakers, parents, grandparents, anyone who understands more English than they dare to say out loud.

## The one idea: one line, two languages

English letters **sit on** a line. Hindi letters **hang from** a line. So both languages can share one.

```
   I drink hot tea.
  ───────────────────
   मैं गर्म चाय पीता हूँ।
```

Everything in the app comes from that line.

| What happens | What the line does |
| --- | --- |
| A sentence is shown | English on top, Hindi below, always in that order |
| You press the mic | The line moves with your voice |
| You said a word | That part of the line is solid pink |
| You missed a word | That part of the line is a gap. Never a red cross |
| You practised today | The day rises above the line |
| Pictures | People stand on the same line |

If a new screen needs a decoration, use the line. If the line does not help, leave the decoration out.

## Rules

1. **Speak first.** The mic is the biggest thing on any practice screen. Typing is always offered under it, because not every room or phone allows talking.
2. **One thing at a time.** A screen asks for one sentence, one word or one choice.
3. **One language for instructions.** Buttons and help are in Hindi, or in English if you switch. Never both at once. The English on the screen is then always the English you are learning.
4. **A mistake is a gap, not a failure.** Say what to add, show the better sentence, let them say it again.
5. **Only say what is true.** The app compares words. It does not grade accents, so it shows words said, not a "fluency score". If Didi does not know a sentence, she says so.
6. **Same things everywhere.** A sentence, a mic and a listen button look and work the same on every screen.

## Where things are

| Tab | Question it answers | Screens |
| --- | --- | --- |
| Today · आज | What do I do now? | `/` |
| Learn · सीखें | How does English work? | `/classroom` first steps, `/rules` and `/grammar` the 22 rules, `/learn` sayings and ready sentences |
| Speak · बोलें | How do I say this? | `/voice` say anything, `/translate-coach` Hindi to English, repeat after Didi |
| Talk · बातचीत | Can I use it with someone? | `/scenarios` five everyday talks, `/roleplay` three talks abroad |
| Mine · मेरा | How am I doing? | `/dashboard` progress, `/vocabulary` my words, `/settings`, `/install` |

`/login`, `/register` and `/admin` sit outside the tabs.

## Look

- **Colour.** Paper white, ink black and one strong colour: rani pink `#d1105a`, the pink of a wedding sari. At night the page is black and the pink is `#ff6a9c`. Pink means "your voice" or "press this". Nothing else is coloured.
- **Type.** Anek, one family drawn for both Devanagari and Latin, so the two languages look like one voice. Smallest text is 16px. People can make all of it bigger in Settings.
- **Shape.** Straight lines, plain rectangles with a small corner, full circles only for the mic and listen buttons.
- **Size.** Anything you press is at least 48px tall.
- **Pictures.** Three flat colours, white ground, one line through the picture. Files are in `public/pictures`.
- **Movement.** Only the line moves, and only when someone is speaking. It stays still if the device asks for less motion.

## Words

Short sentences a neighbour would use. "आप" always. No "AI", no "simulator", no "telemetry". Aarti Didi is patient and brief.

## In the code

- `src/app/globals.css` holds every colour, size and shared class.
- `src/components/Pair.tsx` is the sentence on the line, and the said and missed words.
- `src/components/SpeakBox.tsx` is the mic, the moving line and the typing box.
- `src/components/Say.tsx` is the listen button.
- `src/components/ui/AccessibilityProvider.tsx` holds language, text size, day or night, contrast and Didi's speed.
