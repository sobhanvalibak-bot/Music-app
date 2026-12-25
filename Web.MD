# Skylo Web Experience — Complete Build Prompt

**Project:** Skylo Music  
**Web app:** https://skylo-music.github.io/Music-app/  
**Repository:** https://github.com/Skylo-music/Music-app  
**Document type:** Implementation prompt for the complete Skylo web experience

> **Related document:** [`README.MD`](README.MD) is the main Skylo application and product specification. Read it for the Android app; use this file for all website implementation work.
>
> This document is the authoritative prompt for building, extending, and testing the Skylo website. The main Android application and overall product specification is maintained separately in [`README.MD`](README.MD).

---

## 1. Mission

Build and maintain a polished, responsive web experience for Skylo Music. The website must support both:

1. **Single-track share pages** — a shared song opens with its real title, artist, artwork, available preview/playback actions, and actions to open the song in Skylo or share it.
2. **Playlist / music-pack share pages** — a shared link opens a prepared collection containing the actual ordered tracks, artwork, artist and album metadata where available, and working playback controls supported by the available providers.

The site must work well on mobile browsers and desktop browsers. Preserve compatibility with existing Skylo links and the Android app's share format.

## 2. First rule: inspect the real project before changing it

Before implementation:

- Inspect the repository and current branch.
- Read the current `README.md`, all web source files, styles, scripts, assets, and deployment workflow.
- Inspect the Android link-generation code that creates web share URLs.
- Identify the existing single-track page behavior and preserve working features.
- Do not assume that a feature exists merely because this specification requests it.
- Do not replace working code or redesign unrelated screens without a clear requirement.
- Record the actual files changed and the tests performed.

The current canonical web address is:

`https://skylo-music.github.io/Music-app/`

The website is hosted through GitHub Pages. Do not claim that a change is deployed until the repository has actually been updated and the deployed page has been tested.

## 3. URL contract and backward compatibility

The website must parse query parameters from `window.location.search` and preserve existing shared links.

### 3.1 Parameters

| Parameter | Meaning |
|---|---|
| `n` | Display name of the shared song, playlist, or collection |
| `z` | Encoded playlist payload used by the current Skylo list-sharing implementation |
| `k` | Optional collection type; inspect the current source for exact supported values (existing source uses `r` for artist and `a` for album) |
| `c` | Optional theme color pair in the form `accent,background` |

### 3.2 Theme parameter — required behavior

The `c` parameter is supported by existing user-shared Skylo links and must be preserved.

Format:

`&c=ACCENT_HEX,BACKGROUND_HEX`

Examples:

- Purple on black: `c=a855f7,000000`
- Monochrome white on black: `c=ffffff,000000`

Interpret the first six-digit hex value as the accent color and the second as the deep/background color. Accept an optional leading `#` only if safely normalized. Validate both values strictly before applying them. Reject malformed values and fall back to the existing automatic/default theme without breaking page rendering.

Apply the values to the existing CSS custom properties used by the site (currently the theme is based on `--accent` and `--deep`, subject to source verification). Ensure that asynchronous artwork-based color extraction cannot overwrite an explicitly requested `c` theme. Explicit URL theme takes precedence over automatic artwork color.

Do not hard-code only these two examples. Any valid six-digit hex pair should work.

### 3.3 Default theme and artwork-derived colors

When `c` is absent:

- Preserve the existing theme behavior.
- Keep the existing default values if they remain in the current source (the inspected source used `--accent: #ff7ab6` and `--deep: #14123a`).
- Preserve artwork-based color extraction if it is still used by the current implementation.
- Do not change the default appearance of old links.

When `c` is present and valid:

- Apply the requested accent/background pair.
- Do not let `paint()`, `hueOf()`, `colour()`, or another asynchronous theme operation replace the explicit theme.
- Keep readable text contrast and visible focus/hover/selected states.

### 3.4 Existing `z` payload — do not invent a new format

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

## 4. Core web page experiences

### 4.1 Single-track page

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

### 4.2 Playlist / music-pack page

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

### 4.3 Actual audio and playback

The page must use real provider-supplied preview audio or an authorized provider playback/embed/destination.

- Never fabricate an audio URL.
- Never treat a preview URL as a full-track URL.
- Never claim full playback if only a short preview is available.
- Do not download, proxy, re-host, or expose copyrighted full recordings without the required rights.
- Clearly label external-provider playback when playback leaves the Skylo page.
- Make playback state, loading, errors, and unavailable states understandable.

## 5. Design system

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

## 6. Open in Skylo and sharing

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

## 7. Data and provider integration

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

## 8. Error, loading, and empty states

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

## 9. Accessibility and performance

- Use semantic HTML.
- Support keyboard navigation and visible focus.
- Provide accessible names for icon-only controls.
- Respect reduced-motion preferences.
- Maintain readable contrast for every theme pair; warn or adjust text treatment if needed without silently changing the selected colors.
- Lazy-load noncritical artwork.
- Avoid unnecessary large dependencies.
- Keep the page fast on mid-range Android devices and slower mobile connections.
- Prevent layout shifts while artwork loads.

## 10. Security and privacy

- Never expose private creator/edit tokens in public HTML or URLs.
- Do not upload a user's local audio files as part of sharing.
- Share only the metadata and artwork references necessary for the page, subject to provider rights.
- Validate and sanitize query parameters and provider metadata before rendering.
- Avoid injecting untrusted provider text through `innerHTML`.
- If a backend is added, use unguessable share IDs, authorization for edits/deletes, rate limiting, and revocation support.
- Opening an unlisted share link should not require an account unless the product explicitly changes this requirement.

## 11. Suggested implementation sequence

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

## 12. Acceptance tests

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

## 13. Delivery requirements

When completing a web task:

- Modify the actual source files, not just this document.
- Keep changes focused and explain the purpose of each changed file.
- Provide a concise implementation summary.
- Provide test results, including tests not run.
- Provide the updated ZIP or changed files when requested.
- Do not claim GitHub Pages deployment without a successful push/deployment and a live verification.
- Keep this document in English and update it when the web architecture or URL contract changes.

---

## Reference URLs and source files

- Live website: https://skylo-music.github.io/Music-app/
- GitHub repository: https://github.com/Skylo-music/Music-app
- Repository README: https://github.com/Skylo-music/Music-app/blob/main/README.md
- Android list sharing: `app/src/main/java/com/example/musicapp/SharedList.kt`
- Android single-track sharing: `app/src/main/java/com/example/musicapp/SongLink.kt`
- Android list-share integration: `app/src/main/java/com/example/musicapp/ListShare.kt`
- Main web page: `web/index.html`

## Known live URL examples

Purple accent on black:

`https://skylo-music.github.io/Music-app/?n=Lost%20Soul&z=C8lIVfDJLy5RCM4vzVFwyS_P4_RzCg7wCeMKwZBR0AjOyS9PTVFQUwhKLUstStLEq7YgFag0tACfogiEAEwVbgHc1iOUGOkZKOgqQNVpQ9Vx-rmGuQb5-Ae76igkJ-JlZyZnY3VxakpBRn5RZoVCSGpyRl4-UHduZgXMEgA&c=a855f7,000000`

Monochrome theme parameter:

`c=ffffff,000000`

The examples document the URL contract; always test against the current deployed website before asserting live behavior.
