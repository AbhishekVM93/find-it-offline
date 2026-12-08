# Find It Offline challenge evidence

| Stage | Outcome |
| --- | --- |
| Understand | Find one specific belonging using a few references and recall the latest confirmed location. Processing and storage stay in the browser. |
| Plan | Use a one-item visual-similarity baseline, require human confirmation, and verify offline startup and Android camera behavior separately. |
| Build | Restored the original prototype. Added offline readiness feedback and guarded camera and photo selection against obsolete requests. Reset stale camera state when the browser leaves the page. |
| Test | Four local tests passed, including the three original synthetic matcher tests and a new service worker test. Desktop Chrome opened a previously unvisited URL on the same origin after the local HTTP server stopped. The Chrome automation extension blocked picking the synthetic photo. Android live camera, Last Seen persistence on the phone, and lookalike performance are pending. |
| Review | Retained the existing similarity threshold and user confirmation step. Similar-looking items can score above the threshold. |
| Document | README covers setup, privacy, testing, and publishing. AGENTS.md documents repository guidance. |
| Ship | Published the [public repository](https://github.com/AbhishekVM93/find-it-offline). The [HTTPS demo](https://abhishekvm93.github.io/find-it-offline/) opened and reported offline readiness in desktop Chrome. |
| Automate | GitHub Actions tests pushes and pull requests and deploys the six runtime files from main after checks pass. The hosted test and Pages deployment jobs both passed on run 2. [Workflow runs](https://github.com/AbhishekVM93/find-it-offline/actions/workflows/test.yml) |

## Android acceptance test

1. Record the phone model, Android version, Chrome version, and demo URL. Open the URL online, grant camera permission, and wait for **Ready to reopen offline**.
2. Register one set of keys with multiple angles. Confirm a sighting with a room label and verify its image, timestamp, and room.
3. Turn on airplane mode and verify Wi-Fi is off. Close the app tab and reopen the same HTTPS address. Verify Last Seen, start the camera, confirm a new sighting, and reload to check persistence.
4. Run target-present and target-absent trials with a similar set of keys and a cluttered background. Vary lighting, distance, and orientation. Record correct candidates, wrong candidates, and misses by scenario, along with time to first candidate. Use photos you own if sharing evidence.

Desktop cache evidence and a synthetic matcher pass cover startup and baseline logic. Exact-instance accuracy and the Android airplane-mode result require the phone trials above.
