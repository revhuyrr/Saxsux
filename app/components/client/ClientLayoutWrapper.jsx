"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../Header";
import Footer from "../Footer";
import FloatingIcon from "../FloatingIcon";
import PageTransition from "../page_transition";

export default function ClientLayoutWrapper({ children }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    if (isHome || localStorage.getItem("installDismissed")) return;
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setShowInstallBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, [isHome]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    setShowInstallBanner(false);
    setDeferredPrompt(null);
  };

  const handleDismissBanner = () => {
    localStorage.setItem("installDismissed", "true");
    setShowInstallBanner(false);
  };

  return (
    <>
      {!isHome && <Header />}
      <PageTransition>{children}</PageTransition>
      {!isHome && <FloatingIcon />}
      {!isHome && <Footer />}
      <AnimatePresence>
        {showInstallBanner && !isHome && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between border-t border-pink-100 bg-white/95 px-4 py-3 text-sm text-slate-700 shadow-lg backdrop-blur-xl"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <span>Install Chutxani for a smoother anime night.</span>
            <div className="flex gap-3">
              <button className="rounded-full bg-pink-500 px-4 py-2 text-white" onClick={handleInstallClick}>Install</button>
              <button className="text-slate-500" onClick={handleDismissBanner}>Not now</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
