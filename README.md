---
title: Unity Bundle Workshop
emoji: 🧰
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
---
# Unity Bundle Workshop · Stage 1B

Web interface and FastAPI backend for inspecting Unity AssetBundles with UnityPy.

## Deploy
Create a **new Hugging Face Docker Space**, then upload the complete contents of this folder to its root. The Space builds the Docker image and serves the app on port 7860.

The frontend and API must be served from the same origin. Do not host only `app/` on GitHub Pages and expect `/api/inspect` to work; GitHub Pages cannot run this Python backend.

## Current capabilities
- Upload a Unity bundle / serialized asset file (100 MB demo limit).
- Parse supported files with UnityPy.
- List object names, Path IDs, types and container names where exposed by UnityPy.
- Filter the object list on the client.
- Temporary upload is deleted after request processing.

## Important limitations
- This is a prototype. Parser support varies by Unity version, serialized file layout and asset type.
- No texture export/import, PhysicMaterial editing, or AssetBundle rebuilding yet.
- This Space does not persist uploaded files intentionally. Do not use it for confidential files.
- Free compute availability, sleep/quotas and current provider terms may change. A free Space is not guaranteed to be continuously available.
- The `UnityPy` dependency is installed during the Space build. The code package itself has not been validated against the user's Akagi/Haruna bundles in this offline authoring environment.
