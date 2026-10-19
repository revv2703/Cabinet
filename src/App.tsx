export default function App() {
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

      <section className="empty-state" aria-labelledby="welcome-heading">
        <h2 id="welcome-heading">Your workspace is ready</h2>
        <p>
          Cabinet is at its starting point. Directory browsing and file
          operations will be added in the next steps.
        </p>
      </section>
    </main>
  );
}
