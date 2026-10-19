Build an MVP desktop file explorer named Cabinet.

GOAL
Create a reliable, safety-conscious desktop file explorer focused first on
Windows and macOS. The MVP must browse local and removable disks. Keep the
architecture extensible for Linux and later network-share support

TECH STACK
- Tauri 2
- Rust backend
- React + TypeScript + Vite frontend
- Use current stable compatible dependencies, and document exact versions.
- Prefer Rust commands for filesystem operations. Do not give the frontend
  broad filesystem access when narrow Tauri commands can provide the required
  functionality.
- Use narrow Tauri capabilities and permissions.
- Use native OS integration where appropriate, isolated behind platform
  adapters.

CORE MVP
1. Browse and list one directory at a time.
2. Navigate into directories and provide Back and Forward navigation.
3. Sort by name, file type, size, and modified time; support ascending and
   descending order.
4. Rename, copy, move, and delete selected items.
5. Delete by moving to the OS trash/recycle bin, not permanent deletion.
6. Open files through the operating system’s default application.
7. Show clear, actionable errors for missing paths, permission denial, locked
   files, removable media removal, collisions, and partial failures.
8. Load directory contents asynchronously. Keep the UI responsive. Cancel
   work or ignore stale results when the user navigates to another directory.
9. Support multiple selection and keyboard navigation.
10. Provide accessible labels, visible focus, and sensible empty/loading/error
    states.

VISIT HISTORY AND LAZY LOADING
- Do not recursively crawl the filesystem or build a full-disk index.
- Record a folder visit only when the user explicitly navigates to it.
- Persist a bounded local history, initially at most 100 folder records.
- A record may contain the folder path, visit count, and last-visited time.
- Suggest folders using a transparent recency + frequency score. Do not call
  this an LFU cache; distinguish it from an actual cache eviction policy.
- Keep Back/Forward navigation history separate from folder suggestions.
- Do not record file names, file contents, or browsing data beyond the
  minimum folder visit record.
- Let the user clear visit history.
- Do not access or index files in the background.

FILESYSTEM BOUNDARY
Create a clean Rust filesystem service boundary. The frontend must not perform
filesystem operations directly. Expose typed Tauri commands such as:
- list_directory(path, request_id)
- get_entry_metadata(path)
- rename_item(path, new_name)
- copy_items(sources, destination, collision_policy)
- move_items(sources, destination, collision_policy)
- move_to_trash(paths)
- open_with_default_application(path)

Use Rust PathBuf internally. Define serializable request/response types and
typed error categories. Avoid leaking platform-specific implementation details
into the UI. Put Windows/macOS-specific behavior behind small modules or
traits so a Linux implementation can be added later.

SECURITY AND SAFETY
- Run as the ordinary user. Never request sudo/admin privileges or silently
  relaunch elevated.
- Never attempt to bypass filesystem permissions.
- Validate every path and operation in Rust; frontend validation is only for UX.
- Do not silently overwrite files. Support explicit collision choices such as
  skip, replace after confirmation, or keep both.
- Do not follow symlinks recursively. Clearly represent links where possible.
- Re-check paths immediately before mutations because files may change after
  listing.
- Report partial copy/move results accurately.
- Use OS trash/recycle behavior for deletion.
- Make permanent deletion out of scope unless separately implemented as an
  explicitly named, confirmed action.
- Ensure cancellation and navigation changes cannot cause stale directory
  results to replace the current view.
- Avoid logging sensitive full paths by default.

UI
Create a clean desktop layout with:
- Toolbar: Back, Forward, Up, Refresh, current path/breadcrumb.
- Main list: name, kind, size, modified date.
- Status area: item count, loading progress if available, operation errors.
- Context menu or toolbar actions for Open, Rename, Copy, Move, and Move to
  Trash.
- Keyboard shortcuts documented in the README.
- Dialogs for rename, destination selection, and collision resolution.
- Clear confirmation for destructive actions.
- A concise, useful empty state and accessible error messages.

DATA AND PERFORMANCE
- Do not block the UI thread.
- Avoid eagerly loading file contents or thumbnails.
- Do not recursively scan directories.
- Support large directories with incremental/batched UI rendering where
  practical.
- Add cancellation or stale-request protection to directory loading.
- Preserve Unicode names and avoid assuming every native filename can be
  represented as UTF-8. Keep native paths in Rust and provide a safe display
  representation to the frontend.
- Treat removable-drive disconnection during an operation as a normal
  recoverable error.

TESTING
Add unit tests for pure logic and integration tests where practical. Include
test coverage or a manual test checklist for:
- permission denied
- Unicode and unusual filenames
- case-only rename
- deep paths
- removable drives disconnected during use
- directories changing while displayed
- file disappearing between listing and action
- collision policies
- partial copy/move failure
- symlinks and broken symlinks
- keyboard navigation and accessible focus

DELIVERABLES
1. A working, buildable MVP, not just a mockup.
2. README with prerequisites, setup, development commands, build/package
   commands, supported OS targets, architecture, safety decisions, known
   limitations, and manual test checklist.
3. A concise architecture explanation and a list of important dependencies.
4. Clear comments for OS-specific behavior and non-obvious safety choices.
5. Do not claim a feature is implemented unless it works. If a platform API or
   behavior is not implemented, show it as a limitation in the README.

IMPLEMENTATION APPROACH
First inspect the generated project structure and current dependency versions.
Then implement in small, buildable steps:
A. App shell and typed Rust/frontend command boundary.
B. Directory listing and navigation.
C. Sorting and keyboard interaction.
D. Rename/copy/move/trash/open operations.
E. Visit history and ranking.
F. Tests, error handling, README, and release checklist.

After each major step, run formatting, type checking, and tests. At the end,
provide the commands used and report any build or test failures honestly.
