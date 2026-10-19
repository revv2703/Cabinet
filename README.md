# Cabinet

A desktop file explorer for dependable local and removable-disk browsing. Cabinet aims to feel quick and safe, make file operations understandable, and avoid scanning the computer without an explicit request.

**Status:** MVP planning  
**Platforms:** Windows and macOS  
**Planned stack:** Tauri 2, Rust, TypeScript, React, and Vite

## Project vision

Cabinet is a personal project focused on the file-management experience that feels simple, predictable, and local-first. It is meant for users who want to browse files on a machine or removable drive without a heavy app, a cloud sync layer, or a background indexing service that feels invasive.

This project is intentionally small in scope. The goal is not to replace a full operating-system browser or a power-user file manager. Instead, it aims to be a dependable, readable tool for everyday file tasks: opening, moving, renaming, deleting, and navigating folders without surprising behavior.

### Intended users

- People who want a straightforward local file browser on Windows or macOS.
- Users who prefer clear file operations over hidden background scanning.
- Anyone working with removable media, such as external drives or flash storage.
- People who care about clear permissions, transparent actions, and low-risk filesystem behavior.

### Core principles

- Keep the app local-first and transparent.
- Make file operations understandable before they are executed.
- Prefer explicit user intent over automatic scanning or background indexing.
- Protect the user from silent destructive behavior.
- Treat file-system access as privileged and permission-sensitive.

## Current project status

Cabinet has an initial Tauri/React application shell, but no file-browsing or file-operation features yet. The shell is intended for local development only; there is no user-ready installable release. The roadmap and safety decisions below describe intended behavior, not implemented features.

## Privacy and filesystem safety

Cabinet does not aim to index the full machine, watch all folders in the background, or collect file content for analytics or recommendations.

Key expectations:

- Only browse folders the user explicitly opens.
- Do not scan the whole drive for suggestions or metadata without clear intent.
- Keep visit-history data bounded and limited to folder metadata, not file contents.
- Prefer OS-native file operations such as the recycle bin or trash behavior.
- Never silently overwrite files during rename, copy, or move.
- Report partial failures and permission errors clearly.
- Treat symlinks, removable media, and inaccessible locations as edge cases to handle intentionally.

These principles are part of the product design and should guide implementation from the first draft of the app.

## MVP features

- Browse directories and display files and folders.
- Navigate backward and forward through visited locations.
- Sort by name, kind, size, and modified time, in ascending or descending order.
- Rename, copy, move, and delete selected items.
- Open files with the operating system’s default application.
- Show useful errors for unavailable or inaccessible locations.
- Load directory contents asynchronously and incrementally.
- Cancel or ignore stale directory loads after navigation.
- Keep a bounded record of recently and frequently visited folders.
- Support local and removable disks.
- Provide keyboard navigation and accessible controls.

## Architecture

The frontend sends intent-level commands—such as “list this directory” or “move these items”—to the Rust application layer. Filesystem access stays in Rust rather than being implemented directly in the UI.

```text
React / TypeScript UI
        │ Tauri commands
        ▼
Rust application layer
        │
        ├── Filesystem service
        ├── Operation / undo service
        ├── Visit-history service
        └── OS integration adapters
                 ├── Windows
                 └── macOS
```

Suggested Rust modules:

```text
src-tauri/src/
  commands/       # Tauri command handlers and DTOs
  filesystem/     # list, metadata, rename, copy, move, delete
  navigation/     # back/forward history
  visits/         # bounded visit records and ranking
  operations/     # progress, cancellation, undo records
  platform/       # OS-specific integration
  errors.rs       # typed errors suitable for the UI
```

Keep `PathBuf` values on the Rust side where possible. Send serializable entry data to the UI, including display name, item type, available size and modified time, and an opaque path or path token for follow-up operations. Treat incoming paths as untrusted: validate and canonicalize where appropriate, and never rely on a UI check as a security boundary.

Prefer narrow Rust commands for the operations the UI needs over broad direct filesystem access from the frontend. Tauri filesystem capabilities and path scopes should be configured deliberately. Use the native dialog plugin if system file dialogs are needed.

## Loading, history, and ranking

- Do not scan the disk to build “most visited” folders. Record a visit only when the user navigates to a folder.
- Keep a bounded number of records in app data, such as the last 100 visited folders which can be later on configured in the application config.
- A visit record can store a path key, visit count, last-visited time, and optional pinned status.
- Rank suggestions using recency and frequency. For example:

  ```text
  score = recency_weight / (hours_since_last_visit + 1)
        + frequency_weight * log(visit_count + 1)
  ```

This is a ranking heuristic, not a true LFU cache. Keep back/forward navigation history separate from suggested or pinned folders. Let users clear visit history, and do not collect file names or contents for this feature.

Directory listings should be asynchronous. Render entries in batches where possible and keep the UI responsive. Cancel or ignore results from earlier requests after navigation changes. Start with one directory at a time; do not recurse unless the user explicitly starts a future search.

## Filesystem safety and behavior

- **Deletion:** Prefer moving items to the OS trash or recycle bin. If permanent deletion is added later, make it a separate, clearly labeled action.
- **Undo:** Record enough information to reverse a completed move or rename when possible. Do not promise undo for operations that cannot be safely reversed.
- **Name collisions:** Never silently overwrite. Offer clear choices such as skip, replace after confirmation, or keep both with a generated name.
- **Symlinks and aliases:** Do not recursively follow links by default. Distinguish a link from its target where the OS exposes that information.
- **File changes:** Re-check relevant paths immediately before an operation. Report if a file disappeared, changed, became locked, or is no longer accessible.
- **Partial operations:** Copy or move may fail after some work has completed. Report per-item outcomes; do not claim the operation was atomic.
- **Permissions:** Show an actionable permission-denied message. Do not bypass OS permissions or silently relaunch with elevated privileges.
- **Removable drives:** Handle drives disappearing during listings or operations with a useful error and a retry option.
- **Case-only rename:** Handle names that differ only by letter case carefully, especially on filesystems where case sensitivity varies. Use a safe intermediate name if required.
- **Unicode and unusual names:** Preserve native filenames. Do not assume names are valid UTF-8 internally; convert safely for display and retain the original path representation for filesystem operations.

## Build roadmap

### 1. Project setup and app shell

- [ ] Create the Tauri 2 app skeleton with Rust, React, TypeScript, and Vite.
- [ ] Confirm dependency versions and pin supported Windows and macOS requirements.
- [ ] Initialize the project folders, shared types, and app configuration.
- [ ] Set up the Tauri config, app metadata, and window configuration.
- [ ] Add the initial Rust command boundary and typed DTOs.
- [ ] Build a minimal, launchable window with a placeholder layout and empty state.
- [ ] Verify the app compiles and opens before adding feature logic.

### 2. Navigation and directory loading

- [ ] Build the main window layout: toolbar, breadcrumb or path bar, file list, and status area.
- [ ] Add current-directory state, back and forward history, and an up action.
- [ ] Implement a directory-listing command and safe asynchronous loading.
- [ ] Add loading, empty, and error states.
- [ ] Prevent stale results from replacing the current view.
- [ ] Add sorting by name, kind, size, and modified time, with ascending and descending modes.
- [ ] Confirm the app can open a local folder and render its entries.

### 3. Read-only browsing and core UX

- [ ] Add folder navigation by double-click and keyboard.
- [ ] Display available file and folder metadata, including size, kind, and modified time.
- [ ] Add refresh, back, forward, up, and current-path controls.
- [ ] Add keyboard navigation, visible focus, and accessible labels.
- [ ] Implement safe path validation and typed errors for missing or inaccessible directories.
- [ ] Test empty folders and permission-denied paths.

### 4. File operations and collision handling

- [ ] Add rename with validation and confirmation.
- [ ] Add copy and move with destination selection and collision handling.
- [ ] Add open-with-default-application support.
- [ ] Add move-to-trash support using the OS trash or recycle-bin behavior.
- [ ] Report partial failures clearly.
- [ ] Ensure collisions never cause silent overwrites.
- [ ] Verify rename, copy, move, and trash on Windows and macOS.

### 5. Reliability and removable media

- [ ] Add cancellation and stale-request handling for directory loads.
- [ ] Handle removable-drive disconnects during navigation and operations.
- [ ] Re-check paths before mutations and report disappeared or locked files.
- [ ] Define symlink behavior without recursive traversal by default.
- [ ] Add undo where the underlying OS and operation make it safe.
- [ ] Provide actionable errors for permission issues and partial operations.
- [ ] Test deep paths, Unicode names, case-only renames, and collisions.

### 6. Visit history and suggestions

- [ ] Design and persist a bounded visit-record model in app data.
- [ ] Record only folders the user explicitly navigates to.
- [ ] Implement recency and frequency scoring for suggestions.
- [ ] Keep back/forward history separate from suggested folders.
- [ ] Provide a way to clear visit history.
- [ ] Avoid storing file names or contents for this feature.

### 7. Polish and release readiness

- [ ] Add dialogs for rename, copy/move destinations, and collision resolution.
- [ ] Improve empty states, loading indicators, and operation feedback.
- [ ] Review focus order, labels, contrast, and keyboard-only navigation.
- [ ] Document shortcuts and supported-platform limitations in the README.
- [ ] Validate packaging and build commands for Windows and macOS.
- [ ] Run the manual filesystem edge-case checklist.
- [ ] Fix release blockers and document limitations accurately.

## Testing checklist

Test on Windows and macOS, including:

- Empty directories, very large directories, and mixed file types.
- Permission-denied folders and locked or in-use files.
- Unicode, emoji, and unusual characters in names.
- Case-only renames.
- Deep directory paths and long names supported by the target OS.
- A removable drive unplugged during navigation or a file operation.
- Files changing or disappearing between display and action.
- Copy/move collision handling and partial failures.
- Symlinks, broken links, and links pointing outside the current directory.
- Keyboard-only navigation, screen-reader labels, and visible focus.

## Testing and validation workflow

This project should be validated in a deliberately narrow way, focusing on filesystem behavior and safety rather than broad feature coverage. The goal is to prove that navigation, rename, copy, move, trash, and failure states behave predictably on real operating-system files.

Suggested workflow:

- Validate the app window, path bar, and file list on a clean local folder before moving to edge cases.
- Test permission-denied paths and inaccessible directories separately from normal browsing.
- Exercise copy and move paths with name collisions, deep paths, and removable media.
- Check operations while files are changing, locked, or unexpectedly disappear from the filesystem.
- Confirm keyboard-only navigation, focus states, and accessible labels after core interactions are in place.
- Re-run the same validation set on both Windows and macOS before marking a release as ready.

## Development setup

The initial app shell uses Tauri 2, Rust, React, TypeScript, and Vite. It is a development scaffold only; directory browsing and file operations are not implemented yet.

### Prerequisites

- Node.js 18 or newer and npm.
- Rust stable with Cargo, installed through [rustup](https://rustup.rs/).
- On macOS: Xcode Command Line Tools.
- On Windows: Microsoft C++ Build Tools and the WebView2 runtime.

Tauri's platform prerequisites can change; consult the [Tauri prerequisites guide](https://v2.tauri.app/start/prerequisites/) for the current requirements.

### Install and run

From the repository root:

```bash
npm install
npm run tauri dev
```

Vite serves the frontend separately with `npm run dev`. The Tauri command starts that server and opens the desktop window. To build the frontend or package the desktop app:

```bash
npm run build
npm run tauri build
```

The npm dependency versions are pinned in `package.json`; Rust dependency major versions are declared in `src-tauri/Cargo.toml` and will be resolved into `src-tauri/Cargo.lock` on the first Cargo build. Commit the generated lockfile to keep application builds reproducible.

For Rust-only checks while working on the backend:

```bash
cargo fmt --manifest-path src-tauri/Cargo.toml
cargo check --manifest-path src-tauri/Cargo.toml
```

## Completion criteria

- [x] The app builds and opens a functional window.
- [ ] Directory browsing works on local and removable disks.
- [ ] Open, rename, copy, move, and trash actions work safely.
- [ ] Errors and collisions are clear and non-destructive by default.
- [ ] Visit history is bounded and stores only necessary visit metadata.
- [ ] The README describes implemented behavior, not just planned features.
- [ ] The release checklist is complete for the supported platforms.

## Out of scope

- Network shares and cloud-storage providers.
- Full-disk indexing or background recursive scanning.
- Elevated or root operations.
- Archive browsing, file previews, tabs, and advanced search.