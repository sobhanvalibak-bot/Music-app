# Skylo Music — Main Android Application Specification

**Product:** Skylo Music  
**Platform:** Android  
**Primary repository:** https://github.com/Skylo-music/Music-app  
**Canonical web sharing destination:** https://skylo-music.github.io/Music-app/  
**Document type:** Main product and Android application specification

> **Related document:** [`Web.MD`](Web.MD) contains the complete website build and implementation prompt. Keep both files together; this README is the main Skylo product and Android application specification.
>
> **Important — Web implementation prompt:** The complete prompt for building and maintaining the Skylo website is in **[`Web.MD`](Web.MD)**. Read that file whenever implementing, changing, or testing the web experience. This document is the main specification for the Skylo Android application and overall product; it is not a replacement for the web-build prompt.

---

## 1. Product vision

Skylo is a modern Android music player that combines a strong local-first music library with online music discovery and a distinctive visual experience. It should feel like a polished, premium music product while remaining practical, fast, and reliable on everyday Android devices.

The product direction is:

- A capable local music player.
- Online music search and playback through supported providers.
- A personal music library with playlists, favorites, history, and lyrics.
- A distinctive Liquid Glass-inspired interface.
- Shareable Skylo Links and music packs that connect Android and web.
- Optional discovery and social-style features that do not compromise the local-first foundation.

Do not sacrifice core playback reliability for decorative UI or experimental features.

## 2. Existing application baseline

The project baseline described in the existing project documentation and prior source review includes:

- Kotlin.
- Jetpack Compose.
- Android Media3 / ExoPlayer.
- MediaSession integration for system and background playback controls.
- NewPipeExtractor-based online search/playback resolution as described by the project.
- Local device music library.
- Songs, albums, artists, playlists, and favorites.
- Queue management.
- Lyrics support.
- Playback extras and share cards.
- Xiaomi Dynamic Island-style integration/experience where supported.
- Liquid Glass-inspired UI.
- Local profile, favorites, playlists, and settings storage (the previous README describes SharedPreferences for several of these items).

Treat this as a baseline to verify in the actual repository, not a guarantee that every listed feature is complete or bug-free. Inspect the current source before modifying implementation details.

## 3. Non-negotiable product principles

### 3.1 Local-first

The Android app must remain useful without a Skylo account, hosted backend, VPS, or mandatory cloud service.

Keep these features local-first:

- Device music library.
- Local playlists.
- Favorites.
- Playback history and statistics where implemented.
- Settings and appearance preferences.
- Queue and personal playback state where appropriate.
- Downloaded music and locally stored artwork/lyrics where supported.
- Backup/export and restore of user-owned app data.

Online search, streaming, provider metadata, and web sharing naturally require an internet connection. Clearly distinguish online-only functions from local functions.

### 3.2 Preserve existing behavior

Do not break or silently replace:

- Local audio scanning and playback.
- MediaSession/background playback.
- Queue behavior.
- Favorites and playlists.
- Lyrics.
- Existing share links.
- Existing settings and saved user data.
- Current Android navigation and playback entry points.

Before changing a subsystem, inspect its dependencies and existing tests. Prefer incremental changes and migrations that preserve old data.

### 3.3 Privacy by default

- Do not upload the user's local music files.
- Do not require account creation for ordinary local playback.
- Keep personal library data on-device unless the user explicitly chooses a feature that needs sharing or remote storage.
- Explain what metadata is included when publishing a Skylo Link.
- Do not expose private tokens or personal data in public links.

## 4. Main Android feature areas

### 4.1 Local music library

Support the device's available audio library with:

- Song list.
- Album browsing.
- Artist browsing.
- Search and filtering.
- Sorting options.
- Artwork display and fallback artwork.
- Track details and metadata.
- Permission-aware scanning and refresh.
- Empty, loading, and permission-denied states.

Local library browsing and playback must work offline after the device media has been indexed.

### 4.2 Player and playback engine

Use the existing Media3/ExoPlayer architecture unless a source audit identifies a concrete reason to change it.

Core player behavior:

- Play and pause.
- Previous and next.
- Seek/progress.
- Duration and elapsed time.
- Volume where appropriate.
- Queue management.
- Repeat and shuffle.
- Background playback.
- Audio focus handling.
- Headset/Bluetooth/system media controls.
- Notification and lock-screen controls.
- Reliable handling of audio interruptions and player errors.

Keep playback state as the single source of truth. UI components should observe player state rather than maintain conflicting copies.

### 4.3 Online music discovery

Online search and streaming should use supported provider integrations already present in the repository.

Requirements:

- Search tracks and artists.
- Display verified metadata and artwork.
- Distinguish provider results from local files.
- Resolve stream/playback sources only through supported provider behavior.
- Refresh expiring stream URLs when needed.
- Handle unavailable tracks, region restrictions, network failures, and provider changes.
- Do not claim that catalog metadata grants rights to redistribute recordings.
- Do not persist temporary stream URLs as if they were permanent identifiers.

Keep provider adapters modular so providers can be maintained or replaced without rewriting the player UI.

### 4.4 Playlists and favorites

Support:

- Create, rename, and delete local playlists.
- Add/remove tracks.
- Reorder tracks.
- Add/remove favorites.
- Play a playlist or queue.
- Preserve user ordering.
- Handle deleted/missing local files.
- Keep local playlist data available offline.

Sharing a playlist must be an explicit user action and must not convert the local playlist into a cloud library.

### 4.5 Lyrics

Where supported:

- Find and display synchronized or plain lyrics.
- Keep lyrics synchronized with playback when timestamp data exists.
- Handle missing or mismatched lyrics gracefully.
- Respect provider/source requirements.
- Keep locally saved lyric data available offline when permitted.

### 4.6 Appearance and Liquid Glass direction

Use a refined, modern visual language:

- Dark premium surfaces as a strong baseline.
- Liquid Glass-inspired translucent panels where they improve hierarchy.
- Carefully controlled blur and transparency.
- Rounded shapes and consistent spacing.
- Smooth, purposeful transitions.
- Clear typography and readable contrast.
- Responsive layouts for different screen sizes.
- Respect Android system bars, cutouts, and safe areas.

Visual polish must not reduce legibility, accessibility, battery life, or playback responsiveness. Avoid excessive blur, permanent animations, and unnecessary recomposition.

### 4.7 Dynamic Island and system integration

Where supported by the device and Android version, provide a compact now-playing experience inspired by Dynamic Island patterns.

- Reflect the actual playback state.
- Provide useful playback controls.
- Handle collapsed and expanded states.
- Respect touch targets and accessibility.
- Do not assume all devices support identical system-level behavior.
- Keep the main player and notification controls functional if this enhancement is unavailable.

### 4.8 Share cards and Skylo Links

Skylo should support sharing a single track or a prepared playlist/music pack.

User-facing concepts:

- **Skylo Link:** a shareable web URL for a song or collection.
- **Skylo Pack:** the content shown by a shared collection link.
- **Create with Skylo:** a flow for turning a music request into a curated collection.
- **Open in Skylo:** an action that opens the corresponding item in the Android app when installed.

A share flow should:

1. Identify the selected track or playlist.
2. Resolve and verify available metadata.
3. Let the user review the content before publishing where a remote pack is created.
4. Generate a valid share URL using the supported web contract or a documented backend format.
5. Offer copy/share actions.
6. Preserve the ability to open the shared item in the browser.

The web experience is specified separately in `Web.MD`. Read and follow it for all website work.

### 4.9 Smart music packs and natural-language creation

The longer-term creation flow should understand requests such as:

- A playlist by a named artist.
- A playlist with a requested number of tracks.
- A mood or genre collection.
- Similar songs to a selected track.
- A collection from a specified album.
- Explicit include/exclude instructions.

Extract only what the user actually specifies:

- Collection type.
- Artist and track names.
- Mood, genre, language, or era.
- Requested track count.
- Ordering requirements.
- Include/exclude constraints.

Search real catalogs, show candidate matches, and allow add/remove/replace/reorder before publishing. Do not fabricate song names, artists, album titles, artwork, durations, preview URLs, or provider identifiers.

A modest default track count may be proposed when none is specified, but the count must be shown clearly and should be easy to change.

### 4.10 Optional future product ideas

These are potential product directions, not claims that they already exist:

- Song DNA: explain a track's sound and metadata.
- Discover Swipe: browse and shortlist recommendations.
- Smart DJ: generate a queue based on listening context.
- Wrapped: personal listening summaries.
- Canvas: short visual loops or artwork experiences.
- Music Diary: notes and memories associated with tracks.
- Visualizer: audio-reactive visual effects.
- Community playlists: shared collections with appropriate privacy controls.

Implement these only after core playback, library stability, and data ownership are protected.

## 5. Skylo web and sharing contract

**Canonical web page:** https://skylo-music.github.io/Music-app/

The Android app and website must agree on link generation and decoding. Do not independently invent incompatible formats.

### 5.1 Current playlist URL parameters

The current web list-sharing contract includes:

| Parameter | Meaning |
|---|---|
| `n` | Playlist/collection display name |
| `z` | Compressed and URL-safe Base64-encoded playlist payload |
| `k` | Optional type marker; inspect current implementation (`r` artist, `a` album in the inspected source) |
| `c` | Optional theme colors: `accent,background` |

### 5.2 Theme examples

The user has supplied a working-style Skylo URL containing:

`c=a855f7,000000`

This represents a purple accent (`#A855F7`) with a black/deep background (`#000000`).

For monochrome white-on-black:

`c=ffffff,000000`

When generating links, preserve the requested theme parameter. Do not remove `c` during copy, share, or deep-link handling.

The website implementation and test requirements are defined in `Web.MD`.

### 5.3 `z` payload format

The inspected `SharedList.kt` implementation uses:

- Track lines containing `title<TAB>artist`.
- Newline separation between tracks.
- Raw DEFLATE compression.
- URL-safe Base64 encoding without line breaks or padding.

This is compression plus encoding, not encryption. Do not describe it as encrypted and do not invent a secret-key format.

The Android encoder and browser decoder must remain compatible. Before changing the payload, introduce explicit versioning and preserve decoding for existing shared links.

### 5.4 Single-track links

Inspect `SongLink.kt` and the live web source for the exact current single-track parameter contract. Do not guess or silently alter it. Keep old shared links working.

## 6. Suggested application architecture

Use the existing architecture as the starting point. Verify actual package names and classes before adding new layers.

Potential separation of responsibilities:

- **Player layer:** Media3/ExoPlayer and playback state.
- **Library layer:** local media scanning, songs, albums, artists.
- **Playlist layer:** local playlists, favorites, queue.
- **Lyrics layer:** lyric lookup, parsing, synchronization, cache.
- **Catalog layer:** provider-specific online search and metadata normalization.
- **Sharing layer:** Skylo Link serialization, pack creation, deep links, share actions.
- **UI layer:** Compose screens and reusable components.
- **Persistence layer:** local settings, playlists, history, and user preferences.

Potential models for the sharing feature:

- `SharePack`
- `SharedTrack`
- `CatalogTrack`
- `MusicRequest`
- `ProviderAvailability`

All optional metadata fields should be nullable. Never fabricate missing data.

## 7. Data and storage

Keep local app data separate from optional remote share-pack data.

Local data may include:

- Playlist definitions and ordering.
- Favorite track references.
- Playback history/statistics.
- User settings.
- Cached metadata and artwork references.
- Locally stored lyrics where permitted.
- Backup/export metadata.

Remote share data, if a backend is introduced, should contain only the fields needed to render a shared pack, such as:

- Public pack ID.
- Pack title and description.
- Ordered track metadata.
- Provider identifiers and official URLs.
- Artwork references where permitted.
- Preview references where permitted.
- Theme colors.
- Creation/update timestamps.
- Public/unlisted/revoked status.

Do not upload local audio files automatically. Keep creator authorization/edit tokens private and out of public URLs.

## 8. Reliability, errors, and edge cases

Handle:

- No local music found.
- Media permission denied.
- A local file moved or deleted.
- Unsupported/corrupt audio.
- Playback service interruption.
- Expired online stream URL.
- Provider/network outage.
- Missing metadata or artwork.
- Lyrics unavailable.
- Empty playlist.
- Invalid or old share link.
- App not installed when opening a web link.
- User cancellation during share creation.

A failure in an optional feature must not crash or disable local playback.

## 9. Accessibility and performance

- Keep controls accessible with clear labels.
- Support system font scaling where practical.
- Use readable contrast.
- Respect reduced-motion preferences where possible.
- Avoid blocking the main thread with media scanning or network work.
- Use lifecycle-aware state collection.
- Avoid duplicate playback engines.
- Avoid unnecessary recompositions and artwork reloads.
- Keep memory usage reasonable on mid-range devices.
- Test background playback and screen-off behavior.

## 10. Security and responsible provider use

- Use supported provider APIs/adapters and follow their usage requirements.
- Do not bypass provider access restrictions.
- Do not redistribute copyrighted full audio without authorization.
- Treat preview and full-track availability as separate states.
- Validate external URLs.
- Do not log secrets or private tokens.
- Keep optional remote sharing opt-in.
- Do not expose private local library content through public links.

## 11. Development workflow

Before implementing a feature:

1. Inspect the current repository and relevant source files.
2. Read the README and existing architecture.
3. Identify existing behavior and dependencies.
4. Make the smallest coherent change.
5. Preserve old data and old share-link compatibility.
6. Add/update tests.
7. Build the Android app.
8. Test on a real or representative Android device where possible.
9. Document what changed and what remains untested.

Do not claim a build, test, or deployment passed unless it actually ran successfully.

## 12. Definition of done

A feature is complete only when:

- It matches the requested behavior.
- Existing playback and library behavior still works.
- Loading, empty, error, and unavailable states are handled.
- Relevant tests/builds have been run.
- Data migrations preserve existing user data.
- Accessibility and performance have been considered.
- Documentation reflects the actual implementation.
- Any web changes also satisfy `Web.MD`.

---

## Project references

- Main repository: https://github.com/Skylo-music/Music-app
- Repository README: https://github.com/Skylo-music/Music-app/blob/main/README.md
- Live web share page: https://skylo-music.github.io/Music-app/
- Web implementation prompt: [`Web.MD`](Web.MD)
- Android list sharing: `app/src/main/java/com/example/musicapp/SharedList.kt`
- Android single-track sharing: `app/src/main/java/com/example/musicapp/SongLink.kt`
- Android list-share integration: `app/src/main/java/com/example/musicapp/ListShare.kt`

## Document relationship

- **[`Web.MD`](Web.MD)** — the detailed, standalone prompt for all website implementation, design, URL handling, color themes, playback, sharing, and web testing.
- **`SKYLO_MAIN_APP_SPEC.md`** — the main Skylo product and Android app specification. Always consult the web prompt for website-specific work.
