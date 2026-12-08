# Find It Offline v0.1

[Open the live demo](https://abhishekvm93.github.io/find-it-offline/)

Register one item from up to five reference photos. Find Now compares live camera frames or a photo against those references. Last Seen keeps the image, time, and room label from the most recent sighting you confirm.

## Run locally

Run `python -m http.server 8000 --bind 127.0.0.1` from the project directory and open [localhost:8000](http://localhost:8000). On Android, use the hosted HTTPS address for camera and offline access. Open it once online and wait for **Ready to reopen offline.**

Center your item in the white square and save a reference. Start the camera or open a wider search photo, enter a room label, and select **Find now**. Select **Confirm sighting** only when the highlighted item is yours. Reopen the same address to see the stored sighting.

Image processing runs in the browser. The app stores reference descriptors and the latest confirmed image, time, and room in browser storage for the current site. **Clear item and sighting** removes them.

## Verification

Run `node --check app.mjs`, `node --check sw.js`, and `node --test`. See [the evidence pack](CODEX_EVIDENCE.md) for measured results and the remaining phone checks.

The matcher compares color and spatial brightness. Similar items, backgrounds, angles, and lighting can trigger false matches or misses. The app treats each highlight as a possible match and asks you to confirm it.

## Publish

Push the project to a public GitHub repository with `main` as the default branch. In **Settings → Pages**, set the source to **GitHub Actions**. Run **Test and deploy** from the Actions tab if the first push ran before Pages was enabled. Confirm that the deployment job succeeded and open the URL it reports. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
