# Skylo Music — Main Android Application Specification

**Product:** Skylo Music  
**Platform:** Android  
**Primary repository:** https://github.com/Skylo-music/Music-app  
**Canonical web sharing destination:** https://music.skylo.workers.dev/  
**Document type:** Main product and Android application specification

---

## Share domain (read before generating any link)

**Every Skylo link, for a track, playlist, album or artist, starts with `https://music.skylo.workers.dev/`.** Never give out a `github.io` link.

| Item | Value |
|---|---|
| Share domain | `https://music.skylo.workers.dev/` |
| Served by | Cloudflare Worker `music` (account subdomain `skylo`) |
| Worker files (repository root) | `preview-worker.js`, `wrangler.toml` |
| Page it serves | GitHub Pages, `https://skylo-music.github.io/Music-app/` (file `docs/index.html`) |
| Deployment | A commit to `main` redeploys the Worker |

Link formats (URL-encode every value):

- Track: `https://music.skylo.workers.dev/?t=TITLE&a=ARTIST`, with optional `&u=SOURCE_URL`, `&img=`, `&bg=`, `&c=`
- Playlist: `https://music.skylo.workers.dev/?n=NAME&z=PAYLOAD`; add `&k=a` for an album or `&k=r` for an artist
- Long list: `https://music.skylo.workers.dev/?n=NAME&img=COVER&k=a#z=PAYLOAD` (keep `n`, `img` and `k` before `#`, because the preview server cannot read anything after it)

Example track: `https://music.skylo.workers.dev/?t=Blinding%20Lights&a=The%20Weeknd`

The Worker adds the chat preview (title, artist, album, year, cover) and reads public Spotify links (`?spotify=LINK`). Add `&check=1` to a track link to see which cover sources answered. Messaging apps cache previews, so add `&v=2` (then 3, 4...) to force a fresh one while testing.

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

### 16.1 Local-first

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

### 16.2 Preserve existing behavior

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

### 16.3 Privacy by default

- Do not upload the user's local music files.
- Do not require account creation for ordinary local playback.
- Keep personal library data on-device unless the user explicitly chooses a feature that needs sharing or remote storage.
- Explain what metadata is included when publishing a Skylo Link.
- Do not expose private tokens or personal data in public links.

## 4. Main Android feature areas

### 17.1 Local music library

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

### 17.2 Player and playback engine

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

### 17.3 Online music discovery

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

The complete web implementation requirements are included in Sections 13–25 of this README. Follow those sections for all website work.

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

**Canonical web page:** https://music.skylo.workers.dev/

The Android app and website must agree on link generation and decoding. Do not independently invent incompatible formats.

### 5.1 Current playlist URL parameters

The current web list-sharing contract includes:

| Parameter | Meaning |
|---|---|
| `n` | Playlist/collection display name |
| `z` | Compressed and URL-safe Base64-encoded playlist payload |
| `k` | Optional type marker; inspect current implementation (`r` artist, `a` album in the inspected source) |
| `c` | Optional theme colors: `accent,background,text,muted,panel` (see Section 29) |
| `img` | Optional cover image URL (see Section 29) |
| `bg` | Optional page background image URL (see Section 29) |

### 5.2 Theme examples

The user has supplied a working-style Skylo URL containing:

`c=a855f7,000000`

This represents a purple accent (`#A855F7`) with a black/deep background (`#000000`).

For monochrome white-on-black:

`c=ffffff,000000`

When generating links, preserve the requested theme parameter. Do not remove `c` during copy, share, or deep-link handling.

The website implementation and test requirements are defined in Sections 13–25 of this README.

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
- Any web changes also satisfy Sections 13–25 of this README.

---

## Project references

- Main repository: https://github.com/Skylo-music/Music-app
- Repository README: https://github.com/Skylo-music/Music-app/blob/main/README.md
- Live web share page: https://music.skylo.workers.dev/
- Android list sharing: `app/src/main/java/com/example/musicapp/SharedList.kt`
- Android single-track sharing: `app/src/main/java/com/example/musicapp/SongLink.kt`
- Android list-share integration: `app/src/main/java/com/example/musicapp/ListShare.kt`

---

# Part II — Skylo Web Experience: Complete Build Specification

# Skylo Web Experience — Complete Build Prompt

**Project:** Skylo Music  
**Web app:** https://music.skylo.workers.dev/  
**Repository:** https://github.com/Skylo-music/Music-app  
**Document type:** Integrated web implementation specification

---

## 14. Web mission

Build and maintain a polished, responsive web experience for Skylo Music. The website must support both:

1. **Single-track share pages** — a shared song opens with its real title, artist, artwork, available preview/playback actions, and actions to open the song in Skylo or share it.
2. **Playlist / music-pack share pages** — a shared link opens a prepared collection containing the actual ordered tracks, artwork, artist and album metadata where available, and working playback controls supported by the available providers.

The site must work well on mobile browsers and desktop browsers. Preserve compatibility with existing Skylo links and the Android app's share format.

## 15. First rule: inspect the real project before changing it

Before implementation:

- Inspect the repository and current branch.
- Read the current `README.md`, all web source files, styles, scripts, assets, and deployment workflow.
- Inspect the Android link-generation code that creates web share URLs.
- Identify the existing single-track page behavior and preserve working features.
- Do not assume that a feature exists merely because this specification requests it.
- Do not replace working code or redesign unrelated screens without a clear requirement.
- Record the actual files changed and the tests performed.

The current canonical web address is:

`https://music.skylo.workers.dev/`

The page is hosted on GitHub Pages and shared through the Cloudflare Worker domain (see "Share domain"). Do not claim that a change is deployed until the repository has actually been updated and the deployed page has been tested.

## 16. URL contract and backward compatibility

The website must parse query parameters from `window.location.search` and preserve existing shared links.

### 16.1 Parameters

| Parameter | Meaning |
|---|---|
| `n` | Display name of the shared song, playlist, or collection |
| `z` | Encoded playlist payload used by the current Skylo list-sharing implementation |
| `k` | Optional collection type; inspect the current source for exact supported values (existing source uses `r` for artist and `a` for album) |
| `c` | Optional theme colors: `accent,background,text,muted,panel` (see Section 29) |
| `img` | Optional cover image URL (see Section 29) |
| `bg` | Optional page background image URL (see Section 29) |

### 16.2 Theme parameter — required behavior

The `c` parameter is supported by existing user-shared Skylo links and must be preserved.

Format:

`&c=ACCENT_HEX,BACKGROUND_HEX`

Examples:

- Purple on black: `c=a855f7,000000`
- Monochrome white on black: `c=ffffff,000000`

Interpret the first six-digit hex value as the accent color and the second as the deep/background color. Accept an optional leading `#` only if safely normalized. Validate both values strictly before applying them. Reject malformed values and fall back to the existing automatic/default theme without breaking page rendering.

Apply the values to the existing CSS custom properties used by the site (currently the theme is based on `--accent` and `--deep`, subject to source verification). Ensure that asynchronous artwork-based color extraction cannot overwrite an explicitly requested `c` theme. Explicit URL theme takes precedence over automatic artwork color.

Do not hard-code only these two examples. Any valid six-digit hex pair should work.

### 16.3 Default theme and artwork-derived colors

When `c` is absent:

- Preserve the existing theme behavior.
- Keep the existing default values if they remain in the current source (the inspected source used `--accent: #ff7ab6` and `--deep: #14123a`).
- Preserve artwork-based color extraction if it is still used by the current implementation.
- Do not change the default appearance of old links.

When `c` is present and valid:

- Apply the requested accent/background pair.
- Do not let `paint()`, `hueOf()`, `colour()`, or another asynchronous theme operation replace the explicit theme.
- Keep readable text contrast and visible focus/hover/selected states.

### 16.4 Existing `z` payload — do not invent a new format

The inspected Android source in `SharedList.kt` uses raw DEFLATE compression followed by URL-safe Base64 encoding without padding. It is **compression/encoding, not encryption**.

The pre-compression playlist text is line-based, with each track represented as:

`title<TAB>artist`

Tracks are separated by newline characters. The browser decoder must remain compatible with the Android encoder, including raw DEFLATE (`deflate-raw`) and Base64URL character conversion.

Important implementation requirements:

- Do not call this encryption.
- Do not add a secret key, AES layer, or password scheme unless a separate versioned format is deliberately designed.
- Do not change the existing payload format without preserving old-link decoding.
- Use the actual Android encoder implementation as the source of truth.
- Handle malformed payloads with a clear error state instead of a blank page.
- Keep URL encoding correct for Unicode, Persian text, punctuation, and spaces.

## 17. Core web page experiences

### 17.1 Single-track page

Show, when available:

- Track title.
- Credited artist name(s).
- Album name.
- Cover artwork.
- Duration and release information when reliably supplied.
- Preview availability and playback state.
- Authorized full-track destination or provider embed, when available.
- Clear unavailable state when no playable preview is supplied.
- `Open in Skylo`.
- `Share` / `Copy link`.
- `Get Skylo` or the existing app-install action.

Do not display fabricated metadata or pretend that a preview is a full song.

### 17.2 Playlist / music-pack page

A playlist URL must render the actual tracks decoded from `z`, not an empty playlist shell or a list of invented recommendations.

Show:

- Playlist / pack name from `n`.
- Cover or a suitable collection artwork treatment.
- Track count.
- Ordered track rows.
- Track title and artist.
- Album, duration, artwork, year, and other metadata only when actually available.
- Current playback state and selected track.
- Play/pause, previous/next, seek/progress, and volume controls where supported.
- Per-track preview or authorized playback action.
- `Open in Skylo`.
- `Share` and `Copy link`.

The UI must remain useful when some tracks have missing artwork, metadata, or previews. One unavailable track must not break the rest of the playlist.

### 17.3 Actual audio and playback

The page must use real provider-supplied preview audio or an authorized provider playback/embed/destination.

- Never fabricate an audio URL.
- Never treat a preview URL as a full-track URL.
- Never claim full playback if only a short preview is available.
- Do not download, proxy, re-host, or expose copyrighted full recordings without the required rights.
- Clearly label external-provider playback when playback leaves the Skylo page.
- Make playback state, loading, errors, and unavailable states understandable.

## 18. Design system

Use the existing Skylo visual identity as the baseline:

- Premium dark interface.
- Cover-led music presentation.
- Clean typography and strong hierarchy.
- Rounded controls and cards.
- Restrained glow/gradient effects.
- Smooth but lightweight transitions.
- Responsive mobile-first layout.
- High contrast and accessible controls.

The color theme must be data-driven through CSS variables. At minimum support:

- `--accent`
- `--deep`

Preserve any other existing variables and extend them consistently rather than scattering hard-coded colors throughout the CSS.

For monochrome links such as `c=ffffff,000000`, the interface should be genuinely black and white: black/deep background, white accent and primary text, neutral gray secondary text, and monochrome borders/control states. Do not leave pink or purple highlights in this mode.

## 19. Open in Skylo and sharing

`Open in Skylo` should:

1. Attempt the project's existing Android deep link / App Link format.
2. Open the corresponding track or playlist when the app is installed and the format is supported.
3. Fall back gracefully to the current web page if the app is unavailable.
4. Never invent a deep-link scheme; inspect the Android manifest and existing link-handling code.

Sharing should:

- Use the Web Share API where available.
- Provide a reliable copy-link fallback.
- Preserve the full query string, including `n`, `z`, `k`, and `c`.
- Show success/failure feedback.
- Avoid stripping the requested theme from a shared link.

## 20. Data and provider integration

Inspect the current providers before changing them. The supplied web source has used catalog lookups such as iTunes Search and Deezer JSONP; the Android application has separately used NewPipeExtractor for online search. Keep provider implementations separated behind clear adapters.

For each provider, document:

- Which metadata fields it supplies.
- Whether artwork is available.
- Whether it supplies a preview URL.
- Whether it supports authorized full playback or only an external destination.
- Attribution requirements.
- Rate limits, caching rules, and region limitations.

Normalize provider results into a consistent internal track model. Missing fields must remain absent/null or be clearly marked unavailable; never guess.

Validate external URLs and use HTTPS wherever supported. Do not treat arbitrary user-provided URLs as trusted media sources.

## 21. Error, loading, and empty states

Implement clear states for:

- Initial page loading.
- Invalid or missing query parameters.
- Invalid `z` payload.
- Empty playlist.
- No catalog match.
- Ambiguous track match.
- Missing artwork.
- Missing or expired preview.
- Full playback unavailable.
- Provider/network failure.
- Unsupported browser playback.
- App not installed.
- Revoked, deleted, private, or expired pack if a backend is introduced.

A partial failure must not blank the entire page.

## 22. Accessibility and performance

- Use semantic HTML.
- Support keyboard navigation and visible focus.
- Provide accessible names for icon-only controls.
- Respect reduced-motion preferences.
- Maintain readable contrast for every theme pair; warn or adjust text treatment if needed without silently changing the selected colors.
- Lazy-load noncritical artwork.
- Avoid unnecessary large dependencies.
- Keep the page fast on mid-range Android devices and slower mobile connections.
- Prevent layout shifts while artwork loads.

## 23. Security and privacy

- Never expose private creator/edit tokens in public HTML or URLs.
- Do not upload a user's local audio files as part of sharing.
- Share only the metadata and artwork references necessary for the page, subject to provider rights.
- Validate and sanitize query parameters and provider metadata before rendering.
- Avoid injecting untrusted provider text through `innerHTML`.
- If a backend is added, use unguessable share IDs, authorization for edits/deletes, rate limiting, and revocation support.
- Opening an unlisted share link should not require an account unless the product explicitly changes this requirement.

## 24. Suggested implementation sequence

1. Audit the existing website and Android share-link implementation.
2. Add robust URL parsing and validation for `n`, `z`, `k`, and `c`.
3. Implement explicit theme precedence and test monochrome/purple themes.
4. Preserve and test old links with no `c` parameter.
5. Improve single-track and playlist rendering without breaking current functionality.
6. Ensure real provider-backed preview/playback states.
7. Implement Open in Skylo and share/copy behavior.
8. Add loading, error, and unavailable states.
9. Add responsive/accessibility/performance checks.
10. Run tests and validate real URLs in mobile and desktop browsers.
11. Update documentation with actual behavior and known limitations.

## 25. Acceptance tests

At minimum, test these cases:

| Test | Expected result |
|---|---|
| Existing single-track link without `c` | Opens with legacy/default behavior |
| Existing playlist link with `n` and `z` | Correct name and ordered tracks render |
| `c=a855f7,000000` | Purple accent on black background |
| `c=ffffff,000000` | Monochrome white-on-black theme |
| Valid custom hex pair | Both colors apply and persist |
| Invalid `c` value | Safe fallback; page still works |
| Theme + asynchronous artwork load | Explicit URL theme remains active |
| Unicode/Persian playlist title | Decodes and renders correctly |
| Invalid `z` | Useful error state; no crash |
| One track has no preview | Other tracks remain usable |
| Preview-only track | Clearly labeled as preview-only |
| App not installed | Web fallback works |
| Share/copy | Full URL including `c` is retained |
| Narrow mobile viewport | No horizontal overflow; controls remain usable |

Do not mark a test as passed unless it was actually run.

## 26. Delivery requirements

When completing a web task:

- Modify the actual source files, not just this document.
- Keep changes focused and explain the purpose of each changed file.
- Provide a concise implementation summary.
- Provide test results, including tests not run.
- Provide the updated ZIP or changed files when requested.
- Do not claim GitHub Pages deployment without a successful push/deployment and a live verification.
- Keep this document in English and update it when the web architecture or URL contract changes.

---

## 27. Web reference URLs and source files

- Live website: https://music.skylo.workers.dev/
- GitHub repository: https://github.com/Skylo-music/Music-app
- Repository README: https://github.com/Skylo-music/Music-app/blob/main/README.md
- Android list sharing: `app/src/main/java/com/example/musicapp/SharedList.kt`
- Android single-track sharing: `app/src/main/java/com/example/musicapp/SongLink.kt`
- Android list-share integration: `app/src/main/java/com/example/musicapp/ListShare.kt`
- Main web page: `web/index.html`

## 28. Known live URL examples

Purple accent on black:

`https://music.skylo.workers.dev/?n=Lost%20Soul&z=C8lIVfDJLy5RCM4vzVFwyS_P4_RzCg7wCeMKwZBR0AjOyS9PTVFQUwhKLUstStLEq7YgFag0tACfogiEAEwVbgHc1iOUGOkZKOgqQNVpQ9Vx-rmGuQb5-Ae76igkJ-JlZyZnY3VxakpBRn5RZoVCSGpyRl4-UHduZgXMEgA&c=a855f7,000000`

Monochrome theme parameter:

`c=ffffff,000000`

The examples document the URL contract; always test against the current deployed website before asserting live behavior.

## 29. Custom colors, images and long lists

Section 29 extends Sections 5 and 16. Old links keep working.

### 29.1 Colors: `c`

`c=accent,background,text,muted,panel`

| Position | Controls |
|---|---|
| accent | Buttons, highlights, seek bar, glow |
| background | Page background and text on accent buttons |
| text | Main text |
| muted | Secondary text (derived from text if empty) |
| panel | Tint of glass panels and borders (defaults to text) |

Each value is a 6-digit hex color. Any position may be empty. `c=mix` still works.

- Purple on black: `c=a855f7,000000`
- Red accent, white text: `c=ff0033,,ffffff`
- Light theme: `c=7c3aed,ffffff,111111,555555,000000`

Brand icons and some shadows are not themeable.

### 29.2 Images

URL-encode each value. Only `https` direct image links are accepted.

- `img=`: cover of the playlist, album or single song
- `bg=`: page background
- Per-track cover: optional third column in the `z` text, `title<TAB>artist<TAB>imageURL`

Example: `?t=Song&a=Artist&img=https%3A%2F%2Fexample.com%2Fcover.jpg`

### 29.3 Long lists

The web page sets no limit on track count. Very long URLs are rejected by the server or cut by messaging apps. Put the parameters after `#` instead of `?`:

`https://music.skylo.workers.dev/#n=My%20List&z=PAYLOAD&c=a855f7,000000`

**Android follow-up (not done here):** `SharedList.kt` / `ListShare.kt` must generate the `#` form for long lists, keep any track limit out of the encoder, and any app link handling must read the fragment.
