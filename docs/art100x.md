# Emberfall Depths art gallery

These screenshots come from the playable game. Open `index.html` and enter the Hall to pick a hero. Choose **Challenges → Boss Rush** for the quickest tour of the nine realms.

## Hall of Heroes

The Knight, Rogue and Mage have illustrated portraits. The little sprite in each corner shows the hero in their starting gear and selected regalia.

![The Knight in firelight, the Rogue framed by foliage and the Mage beside an amethyst staff](art100x-hall.webp)

## Phone view

The portrait cover brings all three heroes to the gates. The original wide illustration stays on desktop.

| Title | Cinder Keep | Iron Warden |
| --- | --- | --- |
| ![Three adventurers overlooking Emberfall](art100x-cover.webp) | ![Opening room above a lava gorge](art100x-keep.webp) | ![The Iron Warden enters the arena above an engraved anvil](art100x-warden.webp) |

## A lantern at noon

The chapter scenes share scenery with the dungeon. The lamp, actors and foreground still change with the story.

![Mara and the Knight beneath the crescent moon](art100x-lantern.webp)

## Moon Orchard

Petals fall behind the Winter Stag. Each guardian has a distinct silhouette and a matching engraving in its Boss Rush arena.

![A crescent inlaid in the Winter Stag's arena above pink trees and lanterns](art100x-orchard.webp)

<details>
<summary>Show the final guardian in the Hollow Sun</summary>

![The Eclipse King beneath a black sun, flanked by molten waterfalls](art100x-eclipse.webp)

</details>

## Rendering notes

The six [WebP assets](../assets/realms/) add about 3.1 MiB and work offline. The three landscape sheets each hold three regions in depth order. The guardian sheet supplies both the sprites and their hit masks. The renderer can fall back to the original dungeon backdrop and procedural sprites while the images load.

Floor engravings sit beneath items and attack warnings. The stone ledges follow explored tiles, so they reveal no hidden passages. **Sound & motion → Reduce motion and screen shake** stops the new parallax, drifting particles and title glints. These effects use a separate random stream from Daily challenges.
