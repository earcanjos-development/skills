---
name: image-pipeline
description: Use when a phone form captures photos that must not exhaust storage - canvas compression with graceful fallback, stored-byte accounting, per-question and per-response ceilings.
---

# The image pipeline: compress on the way in, account for what is stored

## Every file is compressed before it is stored

Phone cameras produce 4000px JPEGs, and base64 adds ~37% - a handful of raw photos exhausts
IndexedDB and takes the tab with it. `captureImage()` runs every file through canvas compression
(1600px long edge, JPEG q0.75) before storage.

## Record the stored size, not the picked size

The attachment records what was **actually stored** (post-compression byte count). Caps and
ceilings then mean something: per-question (6) and per-response (a stored-byte budget across all
questions - capture order wins; over-budget attachments are dropped with feedback).

## Fallbacks are part of the contract

Where canvas is unavailable (test environments, hardened browsers) compression falls back to the
original data URL rather than failing the capture. Corrupt attachments must not take a whole
export down - skip them and keep building.

## Required photo questions are answered by attachments

Image answers live in an attachments array, not in the form's answer map. Required-question
validation must treat a non-empty attachment list as the answer - see the offline-forms skill.
