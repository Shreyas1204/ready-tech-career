"use client";

import Link from "next/link";
import LetterGlitch from "@/components/LetterGlitch"; // Import the background
import SplitText from "@/components/SplitText";     // Import the animated text

export default function HeroSection() {
  return (
    // The main container is now a flex container and relative for positioning
    <main className="relative flex-grow flex items-center justify-center -mt-[88px]"> {/* Adjust for header height */}
      
      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <LetterGlitch
          glitchColors={['#2b4539', '#61dca3', '#61b3dc']}
          glitchSpeed={50}
          centerVignette={true}
          outerVignette={false}
          smooth={true}
          characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 container mx-auto px-4 text-center flex flex-col items-center">
        
        {/* Animated Title */}
        <SplitText
          text="Your Complete Tech Career Launchpad"
          tag="h1"
          className="text-5xl lg:text-6xl font-bold leading-tight mb-6 text-white"
          delay={80}
          from={{ opacity: 0, y: 30, scale: 0.95 }}
          to={{ opacity: 1, y: 0, scale: 1 }}
        />

        <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-10">
          Master coding with interactive DSA visualizations, and an AI chatbot — all in ReadyTechCareer
        </p>

        <Link href="/visualizer">
          <button className="px-10 py-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover transition-colors text-lg">
            Explore the Tools
          </button>
        </Link>
      </div>
    </main>
  );
}