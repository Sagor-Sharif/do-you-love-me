// app/page.tsx
// Update the import path if necessary, for example:
import LovePrank from "./components/LovePrank";

export default function Page() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      {/* Use mediaType="image" with a photo in /public, or mediaType="video" */}
      <LovePrank mediaSrc="/proposal-photo.jpeg" mediaType="image" />
      {/*
        Example for video:
        <LovePrank mediaSrc="/clip.mp4" mediaType="video" />
      */}
    </main>
  );
}
