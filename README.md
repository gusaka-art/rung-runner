# Rung Runner

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gusaka-art/rung-runner/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gusaka-art/rung-runner/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Rung Runner** is a small, complete, original word game: climb a word ladder
by changing exactly **one letter** at a time — and every step must be a real word.

## The twist

No hidden word to guess. **You build the path yourself.** From CAT to DOG,
from COLD to WARM, from PLANT to FRESH — each rung is a choice, and every
choice changes one letter. Wrong guesses cost points, hints cost points, and
the clock is always running.

## How to play

1. Climb from the bottom word to the top word, one rung at a time.
2. Each step changes **exactly one letter** — and must be a real word.
3. Type your word, press **Enter**. Green = you climb. Red = try again.
4. **90 seconds** per ladder. Three ladders: 3, 4, then 5 letters.
5. **H** costs 25 pts and reveals a next word. One hint per ladder.
6. Finish a ladder with no wrong guesses for a +50 perfect bonus.

## Controls

Type letters · **Enter** = climb · **Backspace** = fix · **H** = hint ·
**P** = pause · Click = start / play again

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# open http://localhost:8080
```

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
