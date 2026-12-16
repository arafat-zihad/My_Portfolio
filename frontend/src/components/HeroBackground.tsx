import React from "react";

const HeroBackground = () => {
  return (
    <div className="video-bg-container">
      <img
        src="/background/bg.webp"
        alt=""
        fetchPriority="high"
        className="video-bg-image"
      />
    </div>
  );
};

export default HeroBackground;
