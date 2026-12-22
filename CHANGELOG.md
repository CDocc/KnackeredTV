# Changelog

Each release's section is shown inside the apps (Settings > Updates), so write it for users.
When you tag `vX.Y.Z`, the release workflow publishes the `## X.Y.Z` section below as the release notes.
Keep the version in `package.json` and `android/app/build.gradle` in step with the tag.

## 0.4.3

### New
- Next episode button in the video player for seamless series binge-watching
- Press `N` to skip to the next episode while watching a series

### Fixed
- Episodes are no longer stuck as "unfinished" when you stop watching before or during the credits
- Android TV and remote control navigation now properly focuses the mini player controls
- Mini player controls are now visible when focused, making them fully accessible to remote users
- Category selection now properly handles keyboard focus for remote navigation

### Changed
- Watched episode detection now accounts for typical episode credits (3 minutes)
- Improved keyboard navigation in category lists for better accessibility on Android TV

### Android
- Improved remote control navigation with better focus management on the mini player
- Better category list keyboard navigation with proper focus indicators
- Next episode button available on Android TV and other platforms

## 0.4.2

- Fix Android version refreshing on home screen.

## 0.4.1

### New
- The Windows app is now borderless. Move the mouse to the top edge and minimise, maximise and close buttons appear in the top bar, and you can drag the window by the empty parts of the bar
- Double-click the video to fill the whole window, or switch it to real full screen in Settings > Playback > Double-click on the video
- The player bar has separate Fill window and Full screen buttons. `T` fills the window, `F` goes full screen and `F11` toggles full screen from anywhere
- While a video fills the window or the screen, the top bar slides in over it when you move the mouse to the top edge, so you can still switch pages

### Changed
- `Esc` now steps back one level at a time: full screen, then fill window, then minimise or close the player

### Android
- No changes in this release; the version number moves up so the Windows and Android downloads match

## 0.4.0

### New
- A new look across the app: a dark design with a purple accent, the Roboto typeface, rounded panels and a glowing highlight on whatever you hover over or select with the keyboard or a remote
- A Home screen is now the first thing you see. It has a rotating featured-movie banner, the time and date, shortcut tiles, Continue Watching and a Trending Now row
- A slim top bar replaces the sidebar on every other page, with the same tiles plus search, the PIN lock and switching profiles
- Cleaner purple icons, buttons, progress bars and dialogs everywhere, including the video player controls

### Android
- The Android app has the same new look and a Home screen with the featured banner, tiles, Continue Watching and Trending Now
- The sidebar is replaced by a top bar that shows icons only on phones and icons with names on larger screens

### Fixed
- `npm run dev` now works on Windows

## 0.3.1

### Fixed
- Live TV no longer speeds up after a stall. If the player falls behind, it jumps back to the live broadcast instead of playing faster
- A stream that keeps buffering reconnects at the live edge, so it does not drift minutes behind the channel
- The full-screen player shows when a live channel is behind and has a Jump to live button

### Android
- A channel that buffers after it has started now retries and rejoins the live edge instead of waiting
- Jump to live is on the player bar, next to an On time / behind label when the stream reports it

## 0.3.0

### New
- Settings now shows your version, tells you when a newer release is available and lists what changed
- A badge on Settings in the sidebar appears when an update is out

### Android
- The info bar at the top of the player now hides itself after a few seconds instead of waiting for a screen size to be picked
- Buttons now highlight when you hover over them with a mouse or trackpad, including the Settings cog
- The mini player buttons are bigger and easier to reach with a remote. Press Menu to jump to the mini player and Stop to close it

## 0.2.0

### New
- M3U playlists (public iptv-org lists or your own), profile switching and a remove button on each profile
- Scheduled recordings from the Guide, listed on the Recordings page
- Sort and Reload on Movies and Series
- Docked preview player next to the Live TV grid

### Fixed
- Endless "Loading stream" hangs: streams now reconnect and fall back to alternate URLs

## 0.1.0

- First release: Live TV, Movies, Series, Favorites, Search, EPG, recording and catch-up, multi-view and parental controls
