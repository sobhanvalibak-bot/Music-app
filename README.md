# Music App

A local music player for Android with an iOS-style look: floating liquid-glass tab bar and mini player, large titles, and cover art everywhere. Built with Kotlin and Jetpack Compose.

> AI assistants: to build a song, artist, album or playlist link, follow section 29 directly below.

## 29. Web: building song, artist, album and playlist links with an AI

### Short prompt (all the user needs to send)

The link plus a normal request is enough. No special command is needed.

Persian:

    https://github.com/Skylo-music/Music-app/blob/main/README.md
    برام پلی لیست بساز

English:

    https://github.com/Skylo-music/Music-app/blob/main/README.md
    Make me a playlist

The same way works for one song ("لینک آهنگ ... از ... رو بده") or a singer ("لینک آهنگ‌های ... رو بساز").

### Automatic Intent Detection

- Automatically understand the user's intention from natural language, in any language. No special command, keyword or "Follow section 29" is needed.
- If the user sends the README URL and asks for a link in any natural wording, read the whole file and execute section 29.
- First decide the link type. Do not turn every request into a playlist.

Type | The user asks for | Needed before building
--- | --- | ---
Single song | one named song ("لینک این آهنگ", "link for this song") | song title; artist if the title is ambiguous
Artist | songs of one singer ("آهنگ‌های فلان خواننده", "songs by ...") | artist name and number of songs
Album | one named album | album name; artist if ambiguous
Playlist | a vibe, mood or mix of singers | vibe or songs, and number of songs

- Ask only for what is missing, in one short question, in the user's language. Never ask for information already given.
- A single song never needs a number or a vibe: build it at once.
- An album takes all its official tracks; do not ask for a number.
- If a playlist request has neither vibe nor number, ask: «چه آهنگ‌ها یا وایبی می‌خوای و چند تا؟» / "What vibe or songs do you want, and how many?"
- If a range is given, take the middle number and say which number was selected.
- If the type is truly unclear (for example only a singer's name), ask: one song, or the singer's songs?

### Instructions for the AI

1. Detect the language of the user's latest message automatically. Ask all setup questions in that language. Do not default to English.
2. Follow "Automatic Intent Detection" above to decide whether to ask a question or start building.
3. Keep using the user's language throughout the interaction. If the user changes language, follow the new language. This applies to questions, explanations, and the final response.
4. The conversation language is independent from song-title and playlist-name formatting rules below.
5. If a range is given (for example 10 to 20), take the middle number and clearly say which number was selected.
6. Pick exactly the needed number of real songs (one for a single song, every official track for an album). Verify each song and artist by searching. No duplicates or guesses.
7. Build the link only by running the code below. If you cannot run code, say so and give no link.
8. Reply in the user's language with the link only, plus the song names ("title: artist"). Do not add source or demo links: the page finds them by itself. If the link was not tested in the app, say so in one line.

### Song titles and artist names: language and script rules

- **Persian songs:** Write the song title and artist names in Finglish (Persian words transliterated into Latin letters). Do not use Persian/Arabic script and do not translate Persian titles into English.
- Verify the original Persian spelling first from a reliable source, then transliterate it accurately into Finglish. Do not invent spellings or rely on guesswork.
- Example: `خونه من` becomes `Khooneye Man`, not `My Home`.
- **English songs:** Keep the exact official English spelling.
- **Songs in every other language:** Keep the official title and artist names in the original language and native script. Do not translate or transliterate them into English or another script.
- If the official release itself uses a Latin or English title or stage name, keep that exact official spelling.
- Copy spelling from a source found by searching: the artist's official page, a streaming service, or a reliable music catalogue. Check the title, main artist, and featured artists.
- If the original spelling or identity cannot be verified, choose another song.
- Encode all playlist text as UTF-8 and check that decoding reproduces the exact intended text.

### Playlist name rules

- These rules are for playlists. For an artist link `n` is the artist name, and for an album link the album name, both spelled by the song-title and artist rules above.
- Playlist names must use English or Finglish only.
- Never use Persian/Arabic script in a playlist name.
- Choose a short name that matches the requested vibe.
- The playlist name's language does not have to match the user's conversation language or the songs' languages.

### Demo and song info (must be findable on the web)

- Pick only songs that have a public demo (preview) or official page on the web, for example on Apple Music, Deezer, Spotify, or the artist's official channel.
- Search for every song and open the result. Confirm the title, main artist, featured artists and, when shown, album and year.
- For Persian songs, search and verify using the original Persian spelling, then put the accurate Finglish form in the playlist data.
- In `z`, use the display spelling required by the language rules above. Do not add other fields to `z`.
- Use these pages only to verify the song. Do not put them in the reply or in the link. If a song cannot be verified, replace it.

### Design (cover, background and theme)

- Choose the five colors in `c` from the vibe, for example dark trap: near-black background with a red or purple accent; sad: deep blue or muted purple; energetic: bright accent on black.
- Text must be easy to read on `bg` and `panel`.
- `img`: a real direct `https` image URL that you found and checked, such as official cover art of one of the songs or a free-to-use picture matching the vibe.
- `bg`: optional, a real `https` background image URL with the same mood, dark enough for the text.
- If no real image URL can be verified, leave `img` or `bg` out. Never invent one. Put both into the build code so they are URL-encoded.

### Link format

Type | Link
--- | ---
Single song | `https://skylo-music.github.io/Music-app/?t=TITLE&a=ARTIST`
Artist | `https://skylo-music.github.io/Music-app/?n=ARTIST&k=r&z=DATA`
Album | `https://skylo-music.github.io/Music-app/?n=ALBUM&k=a&z=DATA`
Playlist | `https://skylo-music.github.io/Music-app/?n=NAME&z=DATA`

Parameter | Value
--- | ---
`t`, `a` | Single song only: title and artist, URL-encoded. Several artists are joined with `, `.
`n` | List name, URL-encoded.
`k` | `r` = artist, `a` = album. Leave it out for a playlist.
`z` | `title<TAB>artist` lines, compressed with raw DEFLATE, then Base64URL without padding.
`c` | Optional: five hex colors without `#` (accent,bg,text,muted,panel).
`img` | Optional: real `https` cover URL (for an artist, a photo of the singer), URL-encoded.
`bg` | Optional: real `https` background URL, URL-encoded.

For an artist link without `img`, the page looks up the singer's photo by `n`, so use the exact official name.

If a list link is longer than 6000 characters, use `#` instead of `?`.

### Build and check code

    import zlib, base64
    from urllib.parse import quote

    kind = "playlist"              # "song", "artist", "album" or "playlist"
    name = "Dark Trap Farsi"       # list name; not used for "song"
    songs = [                      # exactly one entry for "song"
        ("Khooneye Man", "Koorosh"),
        ("Burn", "Arta, Parsa"),
    ]
    count = 2                      # number of songs that must be in the link
    colors = "ff2d55,0b0b0f,f5f5f7,8e8e93,17171d"
    img = bg = ""                  # real https links only

    assert kind in ("song", "artist", "album", "playlist")
    assert len(songs) == count == len(set(songs))
    page = "https://skylo-music.github.io/Music-app/"
    enc = lambda v: quote(v, safe="")

    if kind == "song":
        assert count == 1
        title, artist = songs[0]
        url = f"{page}?t={enc(title)}&a={enc(artist)}"
        extra = [("img", img), ("bg", bg)]
    else:
        text = "\n".join(f"{t}\t{a}" for t, a in songs)
        c = zlib.compressobj(9, zlib.DEFLATED, -15)
        z = base64.urlsafe_b64encode(c.compress(text.encode("utf-8")) + c.flush()).decode().rstrip("=")
        # check: decoding must give back the input
        raw = base64.urlsafe_b64decode(z + "=" * (-len(z) % 4))
        assert zlib.decompress(raw, -15).decode("utf-8") == text
        k = {"artist": "&k=r", "album": "&k=a"}.get(kind, "")
        url = f"{page}?n={enc(name)}{k}&z={z}"
        extra = [("img", img), ("bg", bg)]

    if colors:
        url += f"&c={colors}"
    for key, value in extra:
        if value:
            assert value.startswith("https://")
            url += f"&{key}={enc(value)}"
    if kind != "song" and len(url) > 6000:
        url = url.replace("?", "#", 1)
    print(url)

### Common mistakes (do not repeat them)

- Writing `z` by hand or from memory. A real failure: the link opened broken because `z` could not be decompressed. `z` must be copied exactly from the output of code you actually ran.
- Claiming a check that did not happen. If you cannot run code, say so and give no link.
- Editing the link after building it. Do not shorten, re-wrap, translate or retype it, and do not add `...`.
- Adding tracking parameters such as `utm_source=chatgpt.com`. Give only the URL the code printed.
- Wrong compression. Use raw DEFLATE (window bits `-15`), not zlib or gzip, and Base64URL (`-` and `_`) without `=`.
- Guessing songs. Every title and artist must be verified, and the count must match the request.
- Do not write Persian song titles or artist names in Persian script inside playlist data; use verified Finglish.
- Do not translate titles from other languages or change their native scripts.
- Do not use Persian/Arabic script in playlist names.
- Do not ask the setup question in a different language from the user's message.
- Saying section 29 does not exist after reading a cut or cached page. Read the whole file; if the section is still missing, ask the user to attach `README.md`.

### Final check before replying

Run this on the exact URL you are about to send (`url`, `kind` and `count` come from the build code):

    import zlib, base64
    from urllib.parse import urlsplit, parse_qs

    parts = urlsplit(url)
    q = parse_qs(parts.query or parts.fragment)
    if kind == "song":
        assert q["t"][0] and q["a"][0] and "z" not in q
    else:
        z = q["z"][0]
        raw = base64.urlsafe_b64decode(z + "=" * (-len(z) % 4))
        lines = zlib.decompress(raw, -15).decode().splitlines()
        assert len(lines) == count and all(line.count("\t") == 1 for line in lines)
        assert q.get("k", [""])[0] == {"artist": "r", "album": "a"}.get(kind, "")
    assert "utm_" not in url

## Features

- Songs – every track on your device with cover art, title, artist, and duration. Sorted newest first by default.
- Albums and Artists – cover grid and artist list. Tap to play.
- Full player – tap the mini player (or the playback notification) to open it: big cover, seek bar, previous/next, shuffle, repeat, favorite and add to playlist. Swipe down to close.
- Artists – names are split on `,`, `&` and `_`; tap an artist (in the Artists tab or the full player) to see all their songs.
- Compact tab bar – tap a tab, or press and hold the bar and slide left/right to switch tabs. The bars fade out when you scroll down and return when you scroll up.
- Media session – background playback, notification controls, lock-screen controls, and headset or Bluetooth buttons (Media3 `MediaSessionService`).
- Profile – your name, username, bio, and photo, stored on the device. The Profile tab shows your photo.
- Favorites – tap the heart on any song or in the mini player.
- Playlists – create playlists in Profile, or open the song menu (three dots or long-press) to add a song to one.
- Settings (open them from the button in Profile):
  - Theme: system, light, or dark
  - Accent color
  - Sort order: newest, oldest, or A–Z
  - Liquid glass opacity
  - Cover corner roundness
  - Show or hide song duration
- Custom app icon (adaptive and themed).

## Dynamic Island update

- Removed the classic full-width tab dock, the classic glass mini player and the "Classic mode" opaque switch. The app now always uses the floating glass tab bar and the Dynamic Island player.
- Hold the Dynamic Island: an iOS-style frosted menu opens under it (Favorite, Add to playlist, Edit info, Share). The app behind it is blurred (Android 12+); tap outside or press Back to close.
- Hold a song (or tap its three dots): the same frosted menu opens right under the song row. The row lifts and the app behind it blurs (real window blur on Android 12+, soft dim otherwise). It replaces the old bottom sheet and adds Share.

## New in this version

- Swipe gestures like iOS – swipe left or right on the tab bar (the highlight follows your finger and the tab changes live); swipe the mini player left for the next song and right for the previous one.
- Cover theme – Settings > Appearance > Cover: background, cards, glass and highlights take the colour of the playing song's cover.
- Album in the full player – tap the album chip under the artist name to see every song of that album and play any of them.
- Search – round search button next to the tab bar; searches title, artist and album.
- Edit info – pencil button in the full player, or long-press a song > Edit info. Title, artist, album, genre, year and track number are written into the audio file itself (uses jaudiotagger). On Android 10+ the system asks once per edit to allow changing the file.
- Long-press menus everywhere – hold an album, an artist, a playlist or a favorite card: the item lifts, the app blurs and the same frosted menu springs open next to it (Play, Shuffle, Play next, Open, Delete playlist, Share). One reusable `MenuTarget` wrapper in `SongSheet.kt` does it.
- More iOS touches:
  - Swipe from the left edge on album, artist, favorites, playlist and settings pages to go back (the page follows your finger).
  - Swipe a song row: right = favorite, left = play next (haptic tick at the threshold).
  - Pull the Songs tab down to reveal search; let go past the line to open it.
  - A–Z index on the right of the Songs tab when the sort is A–Z (touch or slide, with a letter bubble).
  - Large title collapses into a small top bar on Songs, Albums and Artists.
  - Sheet-style player: the screen behind it shrinks and rounds while the player is open.
  - Round green switches and a segmented control with a sliding pill in Settings.
  - Big pill volume slider (speaker button in the player, bottom row).
  - Sleep timer (moon button in the player): 15 / 30 / 45 / 60 minutes or end of the song; the last 10 seconds fade out.
  - Rubber-band overscroll at the ends of lists comes from Android itself (stretch effect, Android 12+).

## Build

### GitHub Actions (no setup)

1. Push this project to a GitHub repository.
2. Open the Actions tab and run Build APK (it also runs on every push).
3. When it finishes, download `MusicApp-apk` from Artifacts and unzip it to get `app-debug.apk`.

### Locally

Requires JDK 17 and the Android SDK (compileSdk 35).

    gradle assembleDebug

The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

## Permissions

Permission | Why
--- | ---
`READ_MEDIA_AUDIO` (Android 13+) or `READ_EXTERNAL_STORAGE` (older) | Find the music on your device
`POST_NOTIFICATIONS` (Android 13+) | Show the playback notification
`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` | Lets the notification island keep working on phones with strict battery savers
`FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | Keep music playing in the background

## Project structure

    app/src/main/
    ├── AndroidManifest.xml
    ├── java/com/example/musicapp/
    │   ├── MainActivity.kt        Activity, theme and system bars
    │   ├── MusicApp.kt            Root screen, navigation, playback wiring
    │   ├── Screens.kt             Songs, Albums, Artists, Profile, Playlist pages
    │   ├── SettingsScreen.kt      Settings page
    │   ├── Dialogs.kt             Edit profile, new playlist, add to playlist
    │   ├── Bars.kt                Glass mini player and tab bar
    │   ├── Player.kt              Full player screen
    │   ├── Theme.kt               Palette, liquid glass, cover art, icons
    │   ├── Data.kt                Song model, settings, profile store
    │   └── PlaybackService.kt     ExoPlayer and MediaSession
    └── res/                       app icon

## Where data is stored

Everything stays on the device and nothing is uploaded anywhere.

- Settings: `SharedPreferences` file `settings`
- Profile, favorites, playlists: `SharedPreferences` file `profile`
- Profile photo: `profile_photo.jpg` in the app's private storage

## Notes

- The glass effect uses translucency, a light rim, and a soft shadow. It does not blur the content behind it.
- Playlists and favorites refer to songs by their media ID, so a song that is deleted from the device disappears from them.

## Tech

Kotlin 2.0, Jetpack Compose (Material 3), AndroidX Media3 (ExoPlayer and Session), minSdk 24, targetSdk 35.

## Latest completion pass (2026-10-19)

- Added persistent Recently Played history (up to 30 tracks) and a horizontal Recently Played section on the Home/music screen.
- History updates when the Media3 session transitions to a track and persists across app restarts.
- Expanded synchronized-lyrics lookup: tries the exact LRCLIB endpoint, then search results and track detail endpoints; parses minute/second timestamps and filters empty lines.
- Smoothed cover-derived theme color transitions to 1.1 seconds with FastOutSlowIn easing.

Build verification: this archive does not include Gradle Wrapper scripts and the current environment has no `gradle` executable, so an Android compile could not be run here. Please run `assembleDebug` in GitHub Actions to validate the full Android toolchain. Existing notification currently relies on Media3's standard media-session controls; custom Shuffle/Repeat/Like notification buttons are not yet implemented in this pass.

## Playback extras (inspired by BitChord, local files only)

- Crossfade (Settings > Playback, or the Playback sheet in the full player): 0–12 s. While the next song fades in, a short helper player finishes the old one and fades it out. With crossfade off, ExoPlayer's normal gapless playback is used.
- Playback speed 0.5×–2× (Playback sheet). The chosen speed is remembered.
- Sleep timer: 15/30/45/60 min or "End of song".
- Skip silence: jumps over silent parts inside a song.
- Equalizer: opens the system equalizer on this app's audio session.
- Stats for nerds: format, sample rate, bit depth (Android 12+), channels, bitrate.
- Lyrics (full player > Lyrics): shows a saved `.lrc` for the song, lyrics found inside the audio file, or a `.lrc` you import. Line timing follows the song and tapping a line seeks; enhanced `.lrc` with `<mm:ss.xx>` word times highlights word by word. Lyrics found with Edit info > Find lyrics are now also saved on the device so they work offline afterwards.

New files: `Extras.kt` (sleep timer state, LRC parser, lyrics store, audio info), `PlayerExtras.kt` (lyrics panel and Playback sheet). `PlaybackService.kt` was rewritten to host crossfade, sleep timer and the equalizer session.

## Motion update (iOS-style animations)

- Living player background – soft colour blobs from the cover colour drift slowly behind the full player (`AnimatedCoverBackground`).
- Cover breathes – the cover is big while playing and shrinks with a spring when paused.
- 3D tilt – the full-player cover tilts with the phone (accelerometer, only while the player is open).
- Albums fly in – album cards rise and fade in one after another (`staggerIn`).
- Stretchy header – on album and artist pages, pull the list down and the big cover stretches, then springs back.
- Equalizer bars – the playing song shows dancing bars on its cover; they rest when paused.
- Seek bar grows – the progress line gets thicker while you touch it.
- Heart pulse – liking a song pops the heart and sends out a ring.
- Island swells – the Dynamic Island pill briefly widens when the song changes.
- Shimmer – covers show a light sweep while they load.
- Already there and kept: lyrics with the active line bright and the others blurred, and the spring-sliding tab bar highlight.
- All new helpers live in `Motion.kt`.

## iOS touches, round 2 (v1.2)

- Cover flies into the player – opening the full player makes the cover rise and grow from the mini-player corner with a spring (`Player.kt`).
- Fine scrubbing – drag the seek bar, then move your finger away from it: the further down (or up) you go, the slower the seek (1x, 1/2, 1/4, 1/10). A small label and a haptic tick show the speed.
- Haptics – favorite (heart) and play/pause now give a tap, on top of the tab bar, menus and swipes that already had one.
- Pinch on Albums – spread two fingers for bigger covers, pinch for more columns (1–4). The choice is remembered (`Settings.albumColumns`). Scrolling is not affected.
- Home-screen widget – long-press the home screen > Widgets > Music App. Cover, title, artist, previous / play-pause / next. Colour follows the cover (translucent tint with a light rim; Android widgets cannot blur what is behind them). Tap the cover or the title to open the player. Files: `MusicWidget.kt`, `res/layout/widget_player.xml`, `res/xml/music_widget_info.xml`.
- Search – filter chips (All / Songs / Artists / Albums) and the last 8 searches, with Clear.
- Now-playing share card – the share button in the player now sends a picture (cover colour, cover, title, artist, a small sound-wave) plus the text. Files: `ShareCard.kt`, `res/xml/file_paths.xml` (FileProvider).
- Already in the app and kept: the play queue (drag to reorder, remove, clear upcoming) and playlist reordering by long-press.

Build verification: not compiled in the authoring environment (no Gradle/Android SDK). Run Build APK in GitHub Actions to validate.

## Press effects everywhere (v1.2)

- Switches (`IosSwitch`, used in every Settings switch and the Playback sheet): the knob stretches while a finger is on it, and you can now also drag the knob to the other side.
- Segmented controls (`Segmented`: Theme, Sort, notification size and tint): while pressed the pill grows, lifts with a shadow and follows your finger across the options, with a haptic tick on every change.
- Option pills (`OptionPill`: playback options and the new Search filter chips): shrink slightly under the finger and spring back.

## Search, queue and online update

- Search page – long-press or use the three dots on a result: Play next, Add to queue, Add to playlist, Favorite, Edit info, Share (swipe left on a row = play next, as everywhere else).
- Online search – on the Search page switch On this device / Online. Results come from YouTube (no account or API key, via NewPipeExtractor). Tap a result to listen, tap Video (or the menu > Watch video) to watch. In the full player an online song has an Audio only / Watch video switch that keeps the position.

Online songs can be favorited, added to playlists and queued like local ones (they are remembered in `online_songs` prefs; the stream address is looked up again each time, so old favorites keep working). Online songs cannot be edited (no file) and need an internet connection.

- Tapping a song inside a collection plays only that song – in an album, artist, playlist, favorites, the Search results and the player's album list, a tap puts the song right after the current one and keeps the queue you already had. Only the new Play / Shuffle buttons at the top of album, artist and favorites pages (Play on a playlist, and the long-press menus on albums/artists) queue the whole collection. The Songs tab still plays the whole list from the song you tap.

Files: `Online.kt` (search, stream lookup, online song registry, video surface). `PlaybackService.kt` resolves `npyt://` addresses through a `ResolvingDataSource`. Needs the `NewPipeExtractor` (JitPack) and `okhttp` dependencies and core library desugaring (see `app/build.gradle.kts`). Not compiled in the authoring environment: run Build APK in GitHub Actions. If JitPack cannot find tag `v0.24.8`, use the newest tag from the NewPipeExtractor releases page.
