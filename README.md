# Bolo English

**For people who think in Hindi and want to say it in English.** Press, speak, and hear how to say it.

Live: https://mitraspeak.vercel.app

![The day's sentence, with English above the line and Hindi below it](public/screens/today.png)

## One line, two languages

Every sentence sits on a line. English stands on top of it, Hindi hangs from it, the way Devanagari letters do. When you speak, the line moves with your voice. Words you said turn solid. Words you missed stay as a gap, so you can say them again.

The whole design is written down in [DESIGN.md](DESIGN.md).

## What is inside

| | |
| --- | --- |
| **Today** आज | One sentence to say in English, your week, and what to do next |
| **Learn** सीखें | Word order, `is / am / are`, 22 rules explained with things from home, sayings and ready sentences |
| **Speak** बोलें | Say anything in Hindi or English and get the English back, or let Aarti Didi ask you |
| **Talk** बातचीत | The vegetable market, the doctor, family messages, a café, your grandson, and three talks abroad |
| **Mine** मेरा | Your progress, your saved words, text size, voice speed and colour |

The whole app works in Hindi or in English. Every spoken step can also be typed.

## What it does and does not do

- It compares the **words** you said with the sentence. It does not grade your accent.
- Aarti Didi answers from sentences and rules written into the app. No AI service is called. When she does not know a sentence, she says so.
- Speech is heard and read aloud by your browser. Chrome gives the best result, and some browsers send the sound to their own speech service.

## Run it

```bash
npm install
```

Make a `.env` file with a database path and a long random secret:

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="put a long random value here"
```

```bash
npm run build
```

```bash
npm start
```

Then open http://localhost:3000.

To look around without an account, use the two sample buttons on the sign-in page. They are open to everyone, so keep private things out of them.

## Put it on Vercel

1. Under Settings, Git, connect this repository, with `main` as the production branch.
2. Under Environment Variables, add `JWT_SECRET`: a long random value. Without it, sign-in is not safe.
3. Push to `main`. Changing the branch in settings does not build anything until the next push.

On Vercel the database is a temporary file, so new accounts are lost now and then. A real launch needs a database that lasts.

## The copy to try

`demo/build.mjs` makes a version of the same screens that runs with no server. It is the one on [the portfolio](https://raunaq-nous.github.io/raunaq-portfolio/work/bolo-english/). It keeps everything in memory and forgets it when the tab closes.

```bash
node demo/build.mjs ./out-demo
```

## Test it

```bash
node scripts/test-e2e.js
```

```bash
node scripts/verify-ai.js
```

The first needs the app running. It checks the talks, the rules, sign-in, saved words, points and who can see the teacher's page.

## Built with

Next.js, React, TypeScript, Prisma with SQLite, plain CSS, and the Anek Devanagari typeface.
