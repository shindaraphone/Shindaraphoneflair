
import React from "react";
import "./christmas-effects.css";

const snowflakes = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  duration: `${8 + (i % 9)}s`,
  delay: `${-(i % 14)}s`,
  size: `${10 + (i % 15)}px`,
}));

export default function ChristmasEffects() {
  return (
    <>
      <div className="christmas-lights" />

      <div className="christmas-snow" aria-hidden="true">
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="snowflake"
            style={{
              left: flake.left,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              fontSize: flake.size,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <div className="christmas-banner">
        <span>🎄</span>
        <div>
          <strong>MERRY CHRISTMAS!</strong>
          <p>Celebrate the season with Shindara PhoneFlair 🎁</p>
        </div>
        <span>✨</span>
      </div>
    </>
  );
}
