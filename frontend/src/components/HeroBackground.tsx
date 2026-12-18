import React from "react";

const HeroBackground = ({ image }: { image: string }) => {
  return (
    <div className="video-bg-container">
      <img
        src={image}
        alt=""
        fetchPriority="high"
        className="video-bg-image"
      />
    </div>
  );
};

export default HeroBackground;
