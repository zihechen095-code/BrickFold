# BrickFold · 拼格

[简体中文](README.md) · [Sample model](examples/seated.ldr) · [Parts list](examples/seated.csv) · [MIT license](LICENSE)

Turn a photo into a **3D brick model** you can build layer by layer. Rotate the preview, inspect the instructions, edit the model in BrickLink Studio 2.0 and send a parts list to a supplier.

The browser app and WeChat Mini Program share the same modeling engine. Both are free, with no account or subscription required. Photos are processed on your device and stay there.

![Seated figure at steps 6, 11 and 19, showing the legs, torso and finished model](examples/build.png)

**Try the seated figure.** The built-in example takes 19 steps and uses 535 pieces, including one 16×16 base. The counts above are cumulative. You can try it without choosing a photo.

## Quick start

1. Select **Code → Download ZIP** on GitHub and extract the entire folder.
2. Open `index.html` in desktop Chrome. Keep `engine.js` beside it. No server or package installation is required.
3. Select **演示搭建** (play build), drag to rotate, then move the step slider and select **本层图纸** (layer plan).
4. Choose a photo and switch modes. The interface is in Chinese.

## Choosing a photo

BrickFold crops the center square, samples a 16×16 grid and uses a palette of 12 brick colors. Keep the subject centered and favor bold shapes.

| Mode | How it works | Best input |
| --- | --- | --- |
| 人像 · Portrait | Samples hair, skin, shirt and trouser colors for a fixed seated figure with optional glasses | A front view showing the head and outfit |
| 物体 · Object | Estimates the background from the top left, thickens the silhouette column by column and fills gaps below it with gray supports | A contrasting solid background with an empty top-left corner |
| 风景 · Landscape | Maps dark areas to higher terrain and light areas to lower terrain | A landscape with distinct light and dark regions |

A single photo cannot reveal hidden surfaces. The portrait template determines the pose and facial features. Treat each model as a starting point for editing.

## From model to bricks

- **Studio 模型** exports an LDraw file. Open it in BrickLink Studio 2.0 to edit the design. To try the [sample model](examples/seated.ldr), select **Download raw file** on its GitHub page.
- **打印图纸** prints all steps or lets you save a PDF in the browser print dialog. Start with the 16×16 base and keep the lower edge of each diagram facing you. Numbers indicate LDraw color IDs.
- **采购清单** exports a [CSV parts list](examples/seated.csv) with part ID, color name, LDraw color ID and quantity. Recount the parts after editing the design in Studio.

Before ordering, verify part and color availability with your supplier. Check overhangs, connections and balance. Physical strength and stability have not been tested.

## Platforms

Both versions support rotation, step playback and saving the current view. The desktop browser downloads LDraw and CSV files, while the Mini Program shares them.

**Browser only** — Print all steps or select **录制搭建视频** to record the BrickFold preview. Keep the tab in the foreground. Recording requires MediaRecorder and produces WebM or MP4 depending on the browser. To capture edits in Studio, record Studio separately.

**WeChat** — Import the folder containing `project.config.json` into WeChat DevTools. Use a test account or your own AppID in place of `touristappid`. Configure privacy disclosures and test photo selection, saving and sharing on a physical device before release.

## Contributing

[engine.js](engine.js) handles modeling, layer drawing and exports. The browser entry point is [index.html](index.html). The Mini Program page lives in [pages/home](pages/home). With Node.js installed, run the following from the project root.

```sh
node test.js
```

Tests cover bounds, overlaps, support from below, exported piece counts and steps. Issues and pull requests are welcome. Include your platform, mode, steps to reproduce and expected behavior. Use the built-in example when possible and keep private photos, videos and local developer settings out of commits.

Released under the [MIT license](LICENSE). BrickFold is an independent project with no affiliation with LEGO or BrickLink.
