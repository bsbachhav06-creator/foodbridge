import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { emergencyApi } from '../api/client';
import { EmergencyRequestResponse } from '../types';
import { AlertTriangle, Volume2, X } from 'lucide-react';

export const EmergencyAlertWatcher: React.FC = () => {
  const [alertReq, setAlertReq] = useState<EmergencyRequestResponse | null>(null);
  const seenIdsRef = useRef<Set<number>>(new Set());

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch {
      // Autoplay audio ignored if blocked
    }
  };

  useEffect(() => {
    const checkEmergencies = async () => {
      try {
        const res = await emergencyApi.getAll();
        if (!res.data.success) return;
        const critical = res.data.data.find(
          (r) =>
            r.urgencyLevel === 'CRITICAL' &&
            r.status === 'OPEN' &&
            !seenIdsRef.current.has(r.id)
        );
        if (critical) {
          seenIdsRef.current.add(critical.id);
          setAlertReq(critical);
          playChime();
        }
      } catch {
        // Ignore polling errors silently
      }
    };

    checkEmergencies();
    const id = setInterval(checkEmergencies, 45000);
    return () => clearInterval(id);
  }, []);

  if (!alertReq) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 max-w-sm bg-rose-950 text-white border border-rose-500/60 shadow-2xl rounded-2xl p-4 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-rose-300 text-xs font-extrabold uppercase tracking-wider">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          CRITICAL Emergency Alert
          <Volume2 className="w-3.5 h-3.5 opacity-80" />
        </div>
        <button
          type="button"
          onClick={() => setAlertReq(null)}
          aria-label="Dismiss emergency alert"
          className="text-rose-200 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm font-bold leading-snug">{alertReq.title}</p>
      <p className="text-xs text-rose-100/90">
        {alertReq.servingsNeeded} meals needed • {alertReq.deliveryAddress}
      </p>
      <div className="pt-1 flex justify-end">
        <Link
          to="/emergency"
          onClick={() => setAlertReq(null)}
          className="px-3 py-1.5 rounded-lg bg-[#F05A0A] hover:bg-[#d94e07] text-white text-xs font-bold transition"
        >
          Respond Now →
        </Link>
      </div>
    </div>
  );
};
