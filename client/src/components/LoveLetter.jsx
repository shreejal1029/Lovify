import React, { useEffect, useState } from "react";

export default function LoveLetter() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/love-letter", auth());
      const j = await res.json();
      setData(j);
      if (j.song) {
        window.dispatchEvent(
          new CustomEvent("lovify:autoSong", { detail: j.song })
        );
      }
    }
    load();
  }, []);

  if (!data) return <div className="p-6">Loading…</div>;

  return (
    <section className="relative w-full h-screen">
      {/* Background Video */}
      {data.video && (
        <video
          src={data.video}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Overlay content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-center px-6">
        <h1 className="text-3xl font-bold text-pink-400 mb-4">{data.title}</h1>
        <p className="text-lg text-white/90 leading-8 max-w-2xl mb-6">
          {data.body}
        </p>
        {data.song && (
          <div className="text-sm text-white/70">🎵 {data.song}</div>
        )}
      </div>
    </section>
  );
}

function auth() {
  const t = localStorage.getItem("lovify-token");
  return { headers: { Authorization: "Bearer " + t } };
}

