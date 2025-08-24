import React, { useEffect } from "react";

export default function FallingHearts() {
  useEffect(() => {
    const container = document.getElementById("heart-container");

    function createHeart() {
      const heart = document.createElement("div");
      heart.className = "heart";
      heart.style.left = Math.random() * 100 + "vw";
      heart.style.animationDuration = 3 + Math.random() * 5 + "s"; // 3–8s
      container.appendChild(heart);

      setTimeout(() => {
        heart.remove();
      }, 8000);
    }

    const interval = setInterval(createHeart, 400);
    return () => clearInterval(interval);
  }, []);

  return <div id="heart-container" className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0"></div>;
}
