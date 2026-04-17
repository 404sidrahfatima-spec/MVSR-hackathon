"use client";

import { useState, useEffect } from 'react';
import AuraTwin3D from '@/components/AuraTwin3D';
import TimeScrubber from '@/components/TimeScrubber';
import MetricsDashboard from '@/components/MetricsDashboard';
import TwinVoice from '@/components/TwinVoice';
import { motion } from 'framer-motion';

export default function Home() {
  const [targetYear, setTargetYear] = useState(2026);
  const [predictionData, setPredictionData] = useState<any>(null);
  
  // Basic Habits State
  const [habits, setHabits] = useState({
    sugar_intake: 60,
    sleep_hours: 6,
    activity_level: 40
  });

  const fetchPrediction = async (year: number) => {
    try {
      const res = await fetch("http://localhost:8000/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          current_year: 2026,
          target_year: year,
          current_age: 30,
          current_habits: habits
        })
      });
      if (res.ok) {
        const data = await res.json();
        setPredictionData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPrediction(targetYear);
  }, [targetYear, habits]);

  return (
    <main className="h-screen w-screen flex flex-col md:flex-row p-4 gap-4">
      {/* Simulation / 3D Canvas Section */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass rounded-3xl flex-1 relative flex flex-col items-center justify-center overflow-hidden"
      >
        <AuraTwin3D organStress={predictionData?.organ_stress} />
        
        {/* Time Scrubber positioned over 3D model */}
        <div className="absolute bottom-6 w-[80%] max-w-xl z-10 glass rounded-full p-6 px-10">
          <TimeScrubber targetYear={targetYear} setTargetYear={setTargetYear} />
        </div>
      </motion.div>

      {/* Right Rail: Dashboard & Voice */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full md:w-[400px] flex flex-col gap-4"
      >
        <div className="glass rounded-3xl p-6 flex-1 flex flex-col gap-4 overflow-y-auto">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-300">
            AuraTwin
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground -mt-3 mb-2">Digital Twin Engine</p>
          
          <TwinVoice message={predictionData?.twin_voice_message} year={targetYear} />
          
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
            <h3 className="font-semibold text-sm text-emerald-400">Habits (2026 Baseline)</h3>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs"><label>Daily Sugar Intake</label><span>{habits.sugar_intake}g</span></div>
              <input type="range" min="0" max="150" value={habits.sugar_intake} onChange={e => setHabits({...habits, sugar_intake: Number(e.target.value)})} className="accent-primary" />
            </div>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs"><label>Sleep per Night</label><span>{habits.sleep_hours}h</span></div>
              <input type="range" min="0" max="12" value={habits.sleep_hours} onChange={e => setHabits({...habits, sleep_hours: Number(e.target.value)})} className="accent-primary" />
            </div>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs"><label>Activity Level</label><span>{habits.activity_level}/100</span></div>
              <input type="range" min="0" max="100" value={habits.activity_level} onChange={e => setHabits({...habits, activity_level: Number(e.target.value)})} className="accent-primary" />
            </div>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 min-h-[250px]">
           <MetricsDashboard data={predictionData} year={targetYear} />
        </div>
      </motion.div>
    </main>
  );
}
