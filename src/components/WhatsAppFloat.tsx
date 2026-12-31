"use client";

import React from "react";
import { motion } from "framer-motion";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/utils";

export function WhatsAppFloat({
  phone,
  message,
}: {
  phone: string;
  message: string;
}) {
  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-5 sm:bottom-5">
      <Magnetic strength={0.22}>
        <motion.a
          href={buildWhatsAppUrl(phone, message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with OnSet Solutions on WhatsApp"
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.35 }}
          className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-3.5 py-3 text-xs font-semibold text-[#062413] shadow-[0_14px_34px_-10px_rgba(37,211,102,0.55)] transition-transform hover:scale-[1.04] hover:bg-[#2ee072] sm:px-4"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </motion.a>
      </Magnetic>
    </div>
  );
}
