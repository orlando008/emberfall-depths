# Phase 24 · Portable profile backups

A new ZIP can open with three fresh profiles because browsers may store progress separately for each local copy. Keep the old game folder until you have verified the transfer.

## Move your saves

1. In the old game, press **P** to suspend a live run. Open **Hall of Heroes → Profiles → Back up all 3**. Save the JSON file somewhere you can find it again.
2. On the new device or in the new build, open **Profiles → Restore file…** and select that file. The game checks all three profiles before showing the preview.
3. Select a profile on the left and a destination on the right. Check the names, campaign and challenge turns, and village progress. If the destination contains a profile you want to keep, cancel and back it up first.
4. Choose **Replace slot** to replace that one profile and make it active. To move more profiles, choose **Restore another**. Open **Heroes** to resume either saved run.

| Back up three profiles | Compare before replacing one |
| --- | --- |
| ![Profiles tab with the backup controls](phase24-profiles.png) | ![Tess’s Mage on depth 7 alongside Rowan’s Knight on depth 1](phase24-compare.png) |

The confirmation stays visible even when the details scroll in a short window.

![Restore comparison at 568 × 320](phase24-landscape.png)

## What moves

Each profile keeps its campaign and challenge checkpoints, village, stored gear, Legacy upgrades, achievements, trophies, records and recent run history. Replacing a slot does not merge inventories or grant rewards. Sound and motion preferences stay on the device. File transfers work offline.

**Legacy → Export profile** still produces the original single-profile file. Both **Legacy → Import profile** and **Profiles → Restore file…** accept single profiles and collections. To take a profile back to an earlier compatible build, export it individually.

## If a restore fails

- A damaged, unsupported or oversized file leaves the current profiles unchanged. The file limit is 4 MiB. Try another backup or export again from the old copy.
- If the browser cannot write the destination, choose **Cancel** or **Retry**. **Play temporarily** loads the profile into memory for this session. The previously saved profile remains on disk. Export your new progress before leaving the page.

## Verification

All 161 tests passed with `node --test tests/*.cjs`. The new tests cover independent copies, migration from the original single-profile format, invalid collections, blocked writes and temporary play.

In offline Chromium, a three-profile download from one browser context was restored in fresh contexts at 1600 × 900, 390 × 844, 320 × 568 and 568 × 320. The checks covered cancellation, restoring a second profile from the same file, reloading, resuming a depth 7 story and a Boss Rush warning, importing a single profile, malformed and oversized files, and storage failure. The two untouched slots were checked against their previous contents after the first restore.
