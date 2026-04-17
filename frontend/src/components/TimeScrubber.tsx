import { motion } from 'framer-motion';

export default function TimeScrubber({ targetYear, setTargetYear }: { targetYear: number, setTargetYear: (val: number) => void }) {
  const currentYear = 2026;
  const maxYear = 2046;

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-center text-sm font-semibold text-emerald-400">
        <span>Current ({currentYear})</span>
        <span className="text-xl">Simulation Year: {targetYear}</span>
        <span>Prediction ({maxYear})</span>
      </div>
      <input
        type="range"
        min={currentYear}
        max={maxYear}
        value={targetYear}
        onChange={(e) => setTargetYear(Number(e.target.value))}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
      />
      <div className="flex justify-between text-xs text-muted-foreground mt-1">
        <span>Starting Baseline</span>
        <span>Predictive Engine Active</span>
        <span>+20 Years Max</span>
      </div>
    </div>
  );
}
