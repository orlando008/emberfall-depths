# Reworked themes

Three themes now tell their part of the story in music. The two boss themes share a pattern: a slow intro that plays once, a drum roll, a battle loop, and a farewell when the boss falls during his own theme. The Drowned Belfry is a regular looping region theme.

## The Lich: "Crown of Embers"

The Lich was the eighth keeper, so his fight is built on the Hall theme.

1. **The Oath** plays once when the fight begins. It's the Hall theme, "A Lantern Home," slowed to 64 BPM on glass over a low drone, with no drums. Its fourth chord is darkened and the second half breaks off. A single low bell tolls near the end.
2. **A drum roll** of twelve timpani strokes swells into battle tempo.
3. **The Crown** is the original Lich melody at 144 BPM in brass.
4. **The memory** brings back the Hall melody in brass, doubled by reed an octave below, with busier drums in the last two bars. The Crown and the memory loop for the rest of the fight.
5. **The farewell** plays when the Lich falls, if his theme was playing. One hard hit cuts the loop, a D minor chord holds, glass echoes the Oath and two bells ring. The third bell is left for the epilogue. The music rests for 12 seconds before the Ashen Throne theme returns.

## The Eclipse King: "No Ninth Keeper"

The final fight is where the sunrise wins, so it borrows "The Last Apple," the orchard and village melody.

1. **The Black Sun** plays once when the fight begins. It's the King's own melody slowed to a dirge at 84 BPM in low brass doubled by reed, with a heartbeat drum. A thin high shimmer, the corona, brightens each bar.
2. **A drum roll** swells into battle tempo.
3. **The battle** is his original line at 152 BPM in brass. The end of each four-bar phrase now holds a note instead of filling every eighth.
4. **Dawn breaks through:** "The Last Apple" in the parallel major on lute over flute, with half-time drums and no battle accents. The battle and the dawn loop for the rest of the fight.
5. **The sunrise** plays when he falls: a major chord swells in three waves while the flute sings the apple's last phrase. There are no bells, because the third bell belongs to the epilogue. The music rests for 10 seconds.

## The Drowned Belfry: "Two Bells Below"

The keeper cut the third rope, so the village can call for help but can never signal the all clear. The belfry theme is built around that missing bell.

1. **The tower under water** keeps the original melody note for note, moved to flute over a low drone and a slow harp, at 70 BPM instead of 76. Instead of percussion there are drips: tiny high glass notes in a fixed pattern.
2. **The bells:** every four bars the phrase ends on a low bell struck twice, a beat apart, followed by an empty beat where the third would ring.
3. **The electric guitar** enters with the second phrase: slow picked chord tones on the right with a dotted-eighth echo, and two chiming harmonics on each bell bar.
4. **The bell keeper's song** moves the melody to reed doubled by lute an octave lower, with a soft heartbeat drum. The guitar switches to slow volume swells of root, fifth and octave, adds harmonics on the bell bars, and plays a three-note fill in the last phrase.
5. **The loop point** ends on the same two bells and an empty beat, so the missing bell lands where the music starts over.

The guitar is a new synth voice, `pluck`: a plucked-string model (Karplus-Strong) through light overdrive, a speaker-cabinet filter and an echo. Each music output gets its own guitar chain, so the guitar fades with its track. Strings are computed once per pitch, length and pick and then reused. They use their own seeded noise, so audio never touches the dungeon's randomness.

## Notes

Boss Rush keeps its own theme, so neither farewell plays there. The Sound & motion previewer plays each intro once and then loops the battle.

The sequencer gained a few optional settings to make this possible: a score-level `mix` (pad, swell, drone, lead level, longest held note and where the harp starts), and per-bar `double` (a second instrument an octave below), `snare`, `harp`, `level` and `calm` (no battle accents). Bars can also override `pad` and `swell`. A score can carry an `intro` with an optional `cue` and `roll`, a `farewell`, and its own `cue`, which schedules extra sounds such as bells, drips and guitar at the start of each bar of the loop. Every other theme uses the defaults and sounds exactly as before.
