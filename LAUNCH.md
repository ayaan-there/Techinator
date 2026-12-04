# Techinator launch copy

Canonical used below: `https://techinator.vercel.app/`. If the production hostname changes, replace it in every link and in `web/public/robots.txt` and `web/public/sitemap.xml` before posting.

## Product Hunt

**Tagline**

A robot genie that guesses your tech pick

**Description**

Think of a technologist, tool, language, company or product. Techinator asks up to 20 questions and uses probabilistic information gain to work out your pick. Play in your browser, share the result, and send a challenge to a friend.

**First comment**

Hi Product Hunt — I built Techinator, an original tech guessing game with a circuit-turban robot genie.

Choose a technologist, tool, language, company or product, then answer honestly as the genie narrows down the candidates. The guessing engine runs client-side; no account is needed to play. If it guesses correctly, you can share the result. If you stump it, you can suggest the missing entry for moderation.

I would especially appreciate feedback on question quality, surprising outcomes, and tech entries you would like to see included.

Play here: https://techinator.vercel.app/?utm_source=producthunt&utm_medium=launch&utm_campaign=techinator_launch

## Reddit: r/programming

**Title**

I built Techinator, a browser-based tech guessing game using probabilistic information gain

**Post**

Techinator tries to identify a technologist, programming language, tool, company or product in up to 20 questions.

The interesting part for me was the guessing engine: answers update candidate probabilities, and each turn selects a question using information gain rather than following a fixed decision tree. It also accepts “probably” and “don’t know” answers instead of forcing every question into a binary yes/no. The engine runs in the browser with React and TypeScript.

I would like feedback from programmers on two things: how the question selection handles uncertain answers, and which technologists, languages or developer tools would make good test cases. If you stump it, there is a moderated suggestion flow rather than silently adding unreviewed entries.

Play or inspect a round here: https://techinator.vercel.app/?utm_source=reddit&utm_medium=post&utm_campaign=techinator_launch&utm_content=programming

## Reddit: r/developersIndia

**Title**

Built a tech guessing game; would love feedback and more Indian tech test cases

**Post**

I built Techinator, a small browser game where a robot genie tries to guess the technologist, tool, language, company or product you are thinking of in up to 20 questions.

You can answer yes, no, probably, probably not, or don’t know. The engine updates its candidate probabilities after every answer, so a round is more flexible than a fixed questionnaire. There is no sign-up wall for playing.

I would especially value suggestions from this community for Indian technologists, companies, products and developer tools that would make good additions. Bug reports and examples of rounds where the questions felt repetitive or unclear are also welcome. Suggestions for missing entries go through moderation.

Try it here: https://techinator.vercel.app/?utm_source=reddit&utm_medium=post&utm_campaign=techinator_launch&utm_content=developersindia

## Reddit: r/webdev

**Title**

Showcase: Techinator, a React and TypeScript guessing game with dynamic result cards

**Post**

I built Techinator, a tech-themed guessing game, and I would appreciate web dev feedback on the implementation and play experience.

The stack includes React, TypeScript and Vite, with the probabilistic guessing engine running client-side. A Vercel Edge function generates 1200×630 result images for shared wins, stumps and challenges. The app also includes reduced-motion controls, keyboard-friendly answer actions and challenge links.

Useful feedback would be anything about responsive layout, accessibility, the sharing flow, or edge cases in the question engine. You can play without creating an account, and every suggestion for a missing entry is moderated before inclusion.

Link: https://techinator.vercel.app/?utm_source=reddit&utm_medium=post&utm_campaign=techinator_launch&utm_content=webdev

## X

Think of a technologist, tool, language, company or product. Techinator asks up to 20 questions and tries to guess your pick.

I built it with React, TypeScript and a probabilistic guessing engine. No account needed. Can you stump the robot genie?

https://techinator.vercel.app/?utm_source=x&utm_medium=social&utm_campaign=techinator_launch

## LinkedIn

I’ve been building Techinator, an original browser game that turns tech knowledge into a short guessing challenge.

Think of a technologist, tool, programming language, company or product. A circuit-turban robot genie asks up to 20 questions, using probabilistic information gain to narrow the candidates. Answers such as “probably” and “don’t know” are supported, so the experience is not limited to a rigid yes/no decision tree.

The game uses React, TypeScript and Vite, with a client-side engine and dynamic social cards for results and challenges. Playing does not require an account. Missing-entry suggestions are moderated rather than automatically inserted into the dataset.

I’d welcome feedback on the question quality, accessibility and sharing experience—and I’d especially like to hear which tech pick stumped it.

Try Techinator here: https://techinator.vercel.app/?utm_source=linkedin&utm_medium=social&utm_campaign=techinator_launch

## Demo video script (45 seconds)

Record a real round and use its actual outcome. Do not stage a specific question count or claim that a particular entry always wins.

| Time | Picture | Voice-over / on-screen copy |
| --- | --- | --- |
| 0–5s | Open the Techinator home screen. The robot genie and Play button are visible. | “Think of a technologist, tool, language, company or product. Techinator will try to guess it.” On-screen: **Can Techinator read your tech mind?** |
| 5–19s | Start a round and answer several different questions. Include a “probably” or “don’t know” answer if it occurred naturally in the recorded run. Keep the question counter visible. | “Each answer updates the candidate probabilities. You can say yes, no, probably, probably not, or don’t know.” On-screen: **Up to 20 questions** |
| 19–29s | Show the actual result from the recording, then pause long enough to read the entry name and result. | For a correct guess: “That’s the pick—Techinator got it.” For a stump: “This pick stumped Techinator, and I can suggest it for moderation.” On-screen: show the result exactly as captured. |
| 29–38s | Select Share or copy a challenge link. Briefly show the generated result card or the challenge URL, without exposing personal details. | “Share the result, or challenge a friend to try their own tech pick.” On-screen: **Result cards + challenge links** |
| 38–45s | Return to the home screen and finish on the Play button and Techinator URL. | “No account needed. Can you stump it?” On-screen: **Play at techinator.vercel.app** |

**Production notes:** Use a clean 16:9 screen recording, add burned-in captions for every spoken line, keep cursor movement deliberate, and zoom only enough to keep question text readable on mobile. Use the win or stump narration that matches the captured run, not both.
