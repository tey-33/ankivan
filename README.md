# Ankivan

Offline flashcards for iPhone and desktop: spaced repetition (FSRS), quiz modes and games, and German grammar practice (A1–B2).

This repository holds only the app. Decks and progress live in a separate private repository and are read with a personal key that stays on the device.

`js/fsrs.js` scheduler, `js/model.js` state from events, `js/net.js` sync, `js/render.js` card sides. On every change bump the version in `js/version.js` and `sw.js`.
