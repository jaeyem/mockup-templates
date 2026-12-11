"use client";

/**
 * Shown only when the root layout itself fails, so it brings its own document and plain styles:
 * the app's stylesheet and fonts aren't loaded here.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#0a0a0b",
          color: "#ededed",
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <title>Something went wrong | StudioVertix</title>
        <main style={{ maxWidth: "36rem" }}>
          <h1 style={{ fontSize: "clamp(2.5rem, 8vw, 4.5rem)", lineHeight: 0.95, margin: 0, letterSpacing: "-0.03em" }}>
            The site didn&apos;t load.
          </h1>
          <p style={{ fontSize: "1.125rem", color: "#8f8f95", marginTop: "1.5rem" }}>
            Something went wrong on our side. Trying again usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: "2rem",
              height: "3.25rem",
              padding: "0 1.75rem",
              borderRadius: 999,
              border: 0,
              background: "#ff6b2c",
              color: "#0a0a0b",
              font: "inherit",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
