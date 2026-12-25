<h1 align="center">Diashow</h1>

<p align="center">
  <strong>Your photos deserve better than a crossfade.</strong><br>
  Diashow drops them onto a table, one by one, in warm light with dust in the air.<br>
  One HTML file. No install, no account, no upload.
</p>

<p align="center">
  <img src="docs/show.webp" width="880" alt="Photos fly in one after another, bend in flight and land on a table covered with pictures: a vintage car, a red tricycle, a canal in Bruges, a couple on a bench">
</p>

<p align="center">
  <a href="dist/Diashow.html"><strong>Get Diashow.html</strong></a> (816 kB, that is the whole app)
</p>

## Start in three steps

1. Open [`dist/Diashow.html`](dist/Diashow.html) and click GitHub's download button.
2. Double-click the file. It opens in your browser.
3. Drop a folder of photos on the page, or click **Choose photo folder**.

Press <kbd>F</kbd> for fullscreen and lean back.

Subfolders are included. The app follows your browser's language: German if it is set to German, English for everyone else. Switch any time with **EN** and **DE**.

## It feels like paper

Each photo bends as it flies in and nudges its neighbours aside when it lands. It pulls the dust along through the light beam. Older photos sink into the pile and slowly darken.

Over all of it lies film grain, modelled on seven film stocks from fine Vision3 50D to rough Super 8. Press <kbd>K</kbd> to change the film.

## An ending worth waiting for

After the last photo, the pile takes off and comes together as a heart.

<p align="center">
  <img src="docs/finale.webp" width="880" alt="The photos rise from the table and form a heart, with the caption Thank you for watching below">
</p>

Or as a circle, a name, or the number everyone came to celebrate:

<p align="center">
  <img src="docs/birthday.webp" width="880" alt="The number 40 made of small photos, with the caption Happy birthday, Anna below">
</p>

Press <kbd>E</kbd> to see it right away. To end the show with it, press <kbd>H</kbd> and choose **Finale**.

## Take it with you as a video

Pick your music, click **Create video**, and get an MP4 or WebM in up to 4K at 60 fps, ready for the TV, the projector or the family chat.

<p align="center">
  <img src="docs/export.webp" width="720" alt="The Video tab with format, resolution, frame rate, quality, time per photo, order, ending and music">
</p>

Diashow does not record your screen. It calculates every frame on its own clock, so the video stays smooth even when your computer is not.

The clips above come from this export. The 24-second original in 1080p took less than 20 seconds to render on integrated Intel graphics.

## Your photos stay yours

Your browser may call it an "upload" when you choose a folder. Nothing is sent. `Diashow.html` makes no network requests, not even to load a font.

You don't have to take our word for it: switch off your Wi-Fi and it still works, video export included.

## Controls

| Key | What it does | Touch |
| --- | --- | --- |
| <kbd>Space</kbd> | Pause and resume | Tap the middle |
| <kbd>←</kbd> <kbd>→</kbd> | Previous and next photo | Tap left or right, or swipe |
| <kbd>F</kbd> | Fullscreen | Double-tap the middle |
| <kbd>H</kbd> | Help and all settings | Long press |
| <kbd>↑</kbd> <kbd>↓</kbd> | More or less time per photo | |
| <kbd>M</kbd> | Order: random, file name, date | |
| <kbd>E</kbd> | Preview the finale | |
| <kbd>R</kbd> | Restart the show | |

<details>
<summary><strong>Keys for the effects</strong></summary>

| Key | Effect |
| --- | --- |
| <kbd>K</kbd> | Change the film grain |
| <kbd>B</kbd> | Depth of field |
| <kbd>L</kbd> | Moving light beam |
| <kbd>D</kbd> | Dust |
| <kbd>G</kbd> | Gloss on the arriving photo |
| <kbd>C</kbd> | Colour fringe towards the edges |
| <kbd>T</kbd> | Captions from the file names |

</details>

## Make it yours

Changes made with keys last until you reload. To keep them, open `Diashow.html` in a text editor and edit the `CFG` block near the top. The names are German, and each one is explained in the help under **Customize**.

For example, these lines give you eight seconds per photo, Super 8 grain and the birthday finale from above:

```js
INTERVAL: 8000,
KORN: "super8",
ENDE: "endbild",
FINALE: {
  FORM: "text",
  MOTIV: "40",
  TEXT: "Happy birthday, Anna",
}
```

## Put it on your website

```sh
node build.mjs
```

Upload the contents of `dist/web/` to any static web server. Visitors choose their own photos, and those stay on their computers here too.

Settings go into `config.yaml` next to `index.html`:

```yaml
einstellungen:
  SPRACHE: "en"
  INTERVAL: 8000

demo:
  bilder:
    - demo/01.jpg
    - demo/02.jpg
```

The images under `demo` add a **View demo** button to the start page. Link to `#/en/demo` to start it directly. Put your own images in `web/demo/` before you build, or list web addresses in `web/config.yaml`: the build downloads those once and stores them with the site. The finished site loads nothing from other servers.

## Good to know

- **Browser:** a current Chrome, Edge or Firefox with WebGL 2. For video export, use Chrome or Edge.
- **Photos:** JPG and PNG. Convert HEIC photos from an iPhone first.
- **Slow computer:** Diashow lowers its resolution by itself when it can't keep up.

## Development

The whole app lives in [`src/index.html`](src/index.html), without a framework. The dev server needs Node.js 20.19 or newer.

```sh
npm install
npm run dev      # dev server with live reload
npm run build    # writes dist/Diashow.html and dist/web/
```

The build stops with an error if the app's own code still contains a web address. That keeps the offline promise honest.

## Credits

Video encoding by [Mediabunny](https://mediabunny.dev) (MPL-2.0). The web version reads its settings with [js-yaml](https://github.com/nodeca/js-yaml) (MIT). The photos in the previews come from [Lorem Picsum](https://picsum.photos) and [Unsplash](https://unsplash.com).

## License

[MIT](LICENSE) © Oliver Nürnberger. The bundled libraries and the preview photos keep their own licenses, see Credits.
