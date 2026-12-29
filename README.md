# Catgame

A cat care game for a phone held upright. Look after cats that live their own day, dress them, build out the house, run a cat cafe, and take three of them on a pinball hunt at night.

## Play it on your own computer

There is nothing to build or install. In this folder run

    python3 -m http.server 8000

and open http://localhost:8000. Opening `index.html` straight from the disk does not work, because the browser then refuses to load the cat shapes.

Hunt controls: hold to raise the flippers, tap while a cat is in the air to dash, swipe (or tap a full portrait) for a skill. On a keyboard: space for the flippers and the dash, the left, up and right arrows for the three skills, P to pause.

## What is where

| Folder | What it holds |
| --- | --- |
| `js/data` | Breeds, coats, traits, prices and goods. Most balancing happens here |
| `js/core` | The rules (`sim.js`), sound, and the frame every screen sits in |
| `js/engine` | Cat shapes, coats, poses, clothes and the pixel art picture |
| `js/home` | The house, furniture and what cats do all day (`brain.js`) |
| `js/town` | The street, the shops, the vet, the arcade and the cafe |
| `js/hunt` | Boards (`layouts.js`), hunt rules (`rules.js`), drawing and menus |
| `assets/bodies` | Cat shapes, made ahead of time by `node tools/bake.js`. Run it again after changing a body in `js/data/breeds.js` |

## Checks

    node tools/check.js        # every script reads fine, no name used twice
    node tests/sim.test.js     # care, gold, traits, arcade, saves
    node tests/hunt.test.js    # a bot plays all three stages

## Good to know

The save lives in the player's own browser. The menu can save a copy to a file and load it again. There are no accounts and no server, so the game cannot send alerts while it is closed.
