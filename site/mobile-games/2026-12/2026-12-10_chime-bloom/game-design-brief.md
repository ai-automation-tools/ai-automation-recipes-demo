# Chime Bloom

> Tap glowing bells the instant a shrinking ring closes on them, and leave the grey duds alone.

**Date**: 2026-12-10
**Genre**: rhythm tap
**Platform**: Mobile (portrait, touch-first)
**Status**: Playable build

## Concept

Bells bloom at scattered spots on the screen, each wrapped in a ring that tightens toward it in time with a synthesized beat. You are the one who rings them. Unlike a lane rhythm game, nothing scrolls past a fixed line, so you scan the whole screen and pick the next bell by when it closes.

## How to play

Tap a bell exactly when its outer ring touches its edge. Perfect is within 50 ms, good within 110 ms, ok within 180 ms. Tapping a bell too early spoils it and breaks your combo. Grey X bells are duds: tapping one costs health, ignoring one earns a few points. Green hold bells need a press on the beat and a hold until the white arc finishes. Health drops on misses and the run ends at zero. On desktop, Space or Enter hits the bell closest to closing, R restarts, P pauses.

## Core mechanics

- Approach rings shrink over 1.1 seconds, falling to 0.75 as the run speeds up.
- A 0.45 s trap zone before each bell: tap inside it and the bell is spoiled, so mashing does not work.
- Combo multiplier rises every 10 hits up to x8.
- Perfects and goods refill health a little, so clean play can outlast the occasional miss.
- Hold bells pay 200 points for finishing the hold and break the combo if released early.

## Progression & scoring

Difficulty steps every 15 seconds, and each step adds a different kind of pressure, with tempo rising from 96 to 150 bpm along the way. 0 to 15 s: a bell every other beat. 15 s: a bell every beat. 30 s: twin bells spawn on some beats. 45 s: duds appear on about one spawn in six. 60 s: hold bells. 75 s: extra bells on the offbeats. Hits score 300, 150 or 50 times the combo multiplier. The best score is stored on the device.

## Look & feel

Dark plum night garden with coral, gold, mint and violet bells, drawn entirely on canvas. A soft circle pulses with the beat behind the field. Sound comes from WebAudio: a synthesized kick and hat keep the beat, and every hit plays the next note of a pentatonic scale, so clean play sounds like a melody and a miss is a dull buzz. The game sits in a portrait phone frame on a dark backdrop and fills the screen on small phones.

## What makes it fun

- You read a whole screen rather than three lanes, so deciding which bell to chase next is part of the skill.
- The early-tap trap punishes panic taps. The near-miss between "a little early" and "on time" is where runs are lost.
- Duds make restraint a move: at 45 seconds your instinct to tap everything starts costing you.
- Each hit plays a rising note, so a long combo sounds like you are playing the tune.
