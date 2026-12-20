import React, { useEffect, useState } from 'react';
import { gamificationApi } from '../api/client';
import { AchievementProfileResponse, LeaderboardEntryResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { MotionCard } from '../components/MotionCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Trophy, Award, Target, History, Sparkles, Lock } from 'lucide-react';

export const LeaderboardAndAchievementsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryResponse[]>([]);
  const [profile, setProfile] = useState<AchievementProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const boardRes = await gamificationApi.getLeaderboard();
        if (boardRes.data.success) {
          setLeaderboard(boardRes.data.data);
        }
        if (isAuthenticated) {
          const profRes = await gamificationApi.getProfile();
          if (profRes.data.success) {
            setProfile(profRes.data.data);
          }
        }
      } catch (e) {
        console.error('Failed to load gamification data', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAuthenticated]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#146B3A]">
          Community Recognition &amp; Rewards
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0E4D2D] tracking-tight mt-1">
          Leaderboard &amp; Achievement Profile
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Earn points for verified food rescues (+50 Donor, +60 Volunteer, +80 Emergency), unlock badges, and track milestones.
        </p>
      </div>

      {/* Personal Achievement Profile (if logged in) */}
      {profile && (
        <div className="space-y-6">
          <MotionCard className="bg-gradient-to-br from-[#0E4D2D] to-[#146B3A] rounded-3xl text-white p-6 sm:p-8 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-white/15 text-[#F4A340]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Level {profile.level} • {profile.role}
                </span>
                <h2 className="text-2xl font-extrabold">{profile.fullName}</h2>
                <p className="text-sm text-emerald-100">
                  {profile.totalMealsImpacted.toLocaleString()} meals impacted • {profile.estimatedCo2SavedKg} kg CO₂ avoided
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 min-w-[240px]">
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span>{profile.points} pts</span>
                  <span>Next: {profile.nextLevelPoints} pts</span>
                </div>
                <div className="w-full h-2.5 bg-black/25 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F4A340] rounded-full transition-all"
                    style={{ width: `${Math.min(100, (profile.points / profile.nextLevelPoints) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </MotionCard>

          {/* Badges & Milestones */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <MotionCard delay={0.1} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#0E4D2D]">
                <Award className="w-5 h-5 text-[#F4A340]" />
                <h3 className="text-base font-bold">Achievement Badges</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile.badges.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 rounded-xl border ${
                      b.earned
                        ? 'bg-emerald-50/70 border-emerald-200 text-[#0E4D2D]'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{b.name}</span>
                      {b.earned ? (
                        <Award className="w-4 h-4 text-[#146B3A]" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <p className="text-xs mt-1 opacity-85">{b.description}</p>
                  </div>
                ))}
              </div>
            </MotionCard>

            <MotionCard delay={0.15} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#0E4D2D]">
                <Target className="w-5 h-5 text-[#146B3A]" />
                <h3 className="text-base font-bold">Milestones</h3>
              </div>
              <div className="space-y-4">
                {profile.milestones.map((m) => {
                  const pct = Math.min(100, Math.round((m.current / m.target) * 100));
                  return (
                    <div key={m.title} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{m.title}</span>
                        <span>
                          {m.current} / {m.target}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${m.completed ? 'bg-[#146B3A]' : 'bg-[#F4A340]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </MotionCard>
          </div>

          {/* Contribution History */}
          {profile.history.length > 0 && (
            <MotionCard delay={0.2} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#0E4D2D]">
                <History className="w-5 h-5 text-[#146B3A]" />
                <h3 className="text-base font-bold">Contribution History</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {profile.history.map((h, i) => (
                  <div key={i} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{h.title}</p>
                      <p className="text-slate-500">
                        {h.meals} meals • {new Date(h.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-bold text-[#146B3A] bg-emerald-50 px-2.5 py-1 rounded-full">
                      +{h.pointsAwarded} pts
                    </span>
                  </div>
                ))}
              </div>
            </MotionCard>
          )}
        </div>
      )}

      {/* Monthly Leaderboard */}
      <MotionCard delay={0.25} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#F4A340]" />
          <h2 className="text-lg font-bold text-[#0E4D2D]">Top Contributors Leaderboard</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F8F2] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Contributor</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Meals Impacted</th>
                <th className="px-6 py-3">Top Badge</th>
                <th className="px-6 py-3 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((entry) => (
                <tr key={entry.userId} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-extrabold text-[#0E4D2D]">#{entry.rank}</td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{entry.fullName}</p>
                    {entry.organizationName && (
                      <p className="text-xs text-slate-500">{entry.organizationName}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {entry.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {entry.mealsImpacted.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-[#146B3A] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      {entry.topBadge}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-extrabold text-[#0E4D2D]">
                    {entry.points.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </MotionCard>
    </div>
  );
};
