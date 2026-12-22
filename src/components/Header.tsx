"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { href: "/visualizer", label: "Visualizer" },
  { href: "/problems", label: "Problems" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/chat", label: "AI Chat" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setHidden(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-150%" : "0%" }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed top-5 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl p-3 px-5 sm:px-6 flex justify-between items-center bg-black/40 backdrop-blur-md border border-white/20 rounded-3xl z-40 shadow-lg shadow-black/20"
      >
        {/* Left Side: Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <Image
            src="/lo.png"
            alt="ReadyTechCareer Logo"
            width={44}
            height={44}
            unoptimized
            className="group-hover:scale-105 transition-transform duration-300"
          />
          <span className="hidden sm:block text-2xl font-bold text-white tracking-tight">
            ReadyTechCareer
          </span>
        </Link>

        {/* Centered Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-x-1 absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <span
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 ${
                  isActive(link.href)
                    ? "text-white bg-white/15"
                    : "text-gray-300 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Right Side: Quick CTA + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/problems"
            className="hidden sm:inline-flex items-center px-4 py-2 bg-primary text-white rounded-full hover:bg-primary-hover transition-colors font-semibold text-sm"
          >
            Start Coding
          </Link>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="lg:hidden fixed top-[96px] left-4 right-4 bg-black/80 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl p-5 z-40"
          >
            <nav className="flex flex-col items-center gap-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center"
                >
                  <span
                    className={`p-3 block rounded-xl font-medium text-base transition-colors ${
                      isActive(link.href)
                        ? "bg-white/15 text-white"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </span>
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
