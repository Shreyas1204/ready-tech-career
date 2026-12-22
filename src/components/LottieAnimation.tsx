"use client";

import { useEffect, useRef } from "react";
// Change the import to your new animation file
import animationData from "@/assets/Robo.json";
import lottie from "lottie-web";

const LottieAnimation = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      const animation = lottie.loadAnimation({
        container: ref.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData,
      });
      return () => animation.destroy();
    }
  }, []);

  return <div ref={ref} className="w-full h-full" />;
};

export default LottieAnimation;