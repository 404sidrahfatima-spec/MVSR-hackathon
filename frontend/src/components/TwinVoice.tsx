import { Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TwinVoice({ message, year }: { message: string, year: number }) {
  return (
    <div className="bg-secondary/40 border border-emerald-500/30 rounded-2xl p-4 flex gap-4">
      <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
        <Bot className="text-emerald-400 w-5 h-5" />
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-emerald-400 mb-1">AuraTwin Agent ({year})</h4>
        <AnimatePresence mode="wait">
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-sm text-foreground/90 italic"
          >
            "{message || 'Awaiting synchronization...'}"
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
