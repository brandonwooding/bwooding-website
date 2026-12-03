---
title: "LLMs play Wordle"
date: "2026-06"
type: "Personal Project"
context: "New York Times Games"
---

## Overview

I designed an agentic system to play the New York Times game Wordle using the Claude Agent SDK. The system is self-learning,
reflecting on and refining its strategy with each game. I extracted the reasoning traces for each play, and benchmarked the various Claude models on their average score, speed and cost.

## Outcomes

Most of the models frequently chose 'CRANE' as their starting word. All of them had a 100% win rate, and Opus and Sonnet averaged 3.7 guesses per game over a week. Haiku averaged 4.2 guesses, but often finished games faster than the other models.

[See the project on GitHub](https://github.com/brandonwooding/claude_plays_wordle)