# Phase 17 listening guide

Press **O** and choose a scene under **Follow the game**. The track title appears above the menu. Close the panel to hear the current game scene again. All 15 tracks play through the offline Web Audio synth.

## Listen for the change at bar 17

Each regional theme has a second 16-bar section with a different lead, drum pattern and melody. The harp moves to the downbeat and a lower voice answers the lead. Times below are measured from the first note and rounded to the nearest second.

| Scene | Lead change | Second section | Full loop |
| --- | --- | ---: | ---: |
| Cinder Keep | Reed to lute | 42 s | 83 s |
| Sunken Grove | Flute to lute | 38 s | 77 s |
| Prism Vaults | Glass to flute | 37 s | 74 s |
| Ashen Throne | Reed to glass | 56 s | 113 s |
| Drowned Belfry | Glass to reed | 38 s | 76 s |
| Brass Foundry | Reed to lute | 33 s | 67 s |
| Moon Orchard | Flute to glass | 36 s | 71 s |
| Star Archive | Glass to lute | 40 s | 80 s |
| Hollow Sun | Lute to reed | 53 s | 107 s |
| Emberfall after dawn | Lute to flute | 32 s | 64 s |
| Boss Rush | Brass to reed | 28 s | 56 s |

Compare the first eight bars of **The Last Apple** and **Windows Open Wide**. Moon Orchard introduces the tune in D major on flute. After the profile earns **First light**, visiting Emberfall brings it back on lute at a quicker tempo. The Hall keeps **A Lantern Home**.

## Boss Rush and hero sounds

**Nine Iron Gates** keeps time across all nine arenas. Clearing an arena leaves a repeating figure under sustained chords. A three-hit pickup announces the next fight. The Lich adds a bass pulse in arena four and the Winter Stag adds upper accents in arena seven. The preview cycles through those arrangements at bars 1, 13 and 25.

Try **Test warning** during the last eight bars. The score and its echo dip toward 28% of their current level, then recover starting 380 ms later. Muting effects also disables this dip. The volume sliders retain their values.

Under **Hit and pickup**, compare the Knight’s metallic ring, the Rogue’s paired strikes and the Mage’s rising tones. Gold, ordinary items, gear and rare gear each keep their own pickup melody across classes.

## Verification

- Run `node --test tests/*.cjs` to check score structure, repeatability, routing, class cues, warning timing and gameplay.
- Chromium rendered two complete loops of each of the 11 tracks above at 24 kHz stereo with the default mix. No samples clipped and no full one-second window was silent.
- In a separate Rush render, the first 320 ms of each warning raised the mix’s RMS level over the same passage without the warning by 9.8, 3.5 and 2.2 dB in the three arrangements. After summing to mono and filtering to 300–3400 Hz, the increases were 12.9, 10.9 and 7.8 dB. These figures measure signal level. Perceived clarity still needs a listening check.
- A browser run advanced through all nine arenas by defeating guardians and moving to the stairs programmatically. The same sequencer stayed active through all eight gates. Closing a preview in arena nine restored the final arrangement. Village visits were checked before and after First light.
- The panel and controls fit at 1600×900, 390×844, 320×568, 844×390 and 568×320.

**Remaining playtest** — Listen through two loops per track on headphones and phone speakers. In consecutive Rush arenas, check that the warning is easy to pick out during combat and that the music recovers smoothly afterward.
