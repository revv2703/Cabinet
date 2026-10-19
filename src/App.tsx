import { invoke } from "@tauri-apps/api/core";
import { useState } from "react";

type DirectoryEntry = {
  name: string;
  entry_type: "file" | "folder" | "other";
  size: number | null;
  modified: number | null;
};

export default function App() {
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLoad() {
    setLoading(true);
    setError(null);

    try {
      const directoryEntries = await invoke<DirectoryEntry[]>("list_directory", {
        path: ".",
      });
      setEntries(directoryEntries);
    } catch (error) {
      setError(
        `Could not list directory: ${
          error instanceof Error ? error.message : String(error)
        }. If Cabinet is open in a regular browser, start the desktop app with \`npm run tauri dev\`.`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div className="app-mark" aria-hidden="true">
          C
        </div>
        <div>
          <h1>Cabinet</h1>
          <p>Local files, handled carefully.</p>
        </div>
      </header>

      <section className="directory" aria-labelledby="welcome-heading">
        <div className="directory-heading">
          <div>
            <h2 id="welcome-heading">Directory</h2>
            <p>Load the current application directory to try the Rust command.</p>
          </div>
          <button onClick={handleLoad} disabled={loading}>
            {loading ? "Loading…" : "List current directory"}
          </button>
        </div>

        {error && (
          <p className="directory-message directory-error" role="alert">
            {error}
          </p>
        )}

        {!error && !loading && entries.length === 0 && (
          <p className="directory-message">No entries loaded.</p>
        )}

        {entries.length > 0 && (
          <ul className="entry-list" aria-label="Directory entries">
            {entries.map((entry) => (
              <li className="entry" key={entry.name}>
                <span>{entry.name}</span>
                <span className="entry-type">{entry.entry_type}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
