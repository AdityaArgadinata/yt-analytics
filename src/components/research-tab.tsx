"use client";
import { useMemo } from "react";
import type { AnalyzeResponse } from "@/types";

export default function ResearchTab({ data }: { data: AnalyzeResponse }) {
  // Calculate research metrics
  const researchMetrics = useMemo(() => {
    const videos = data.videos;
    
    // Calculate average metrics
    const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
    const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
    
    // Find top performing videos (top 10%)
    const topPerformers = videos
      .filter(v => v.viewCount > avgViews)
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, Math.max(5, Math.floor(videos.length * 0.1)));
    
    // Find underperforming videos (bottom 10%)
    const underPerformers = videos
      .filter(v => v.viewCount < avgViews * 0.5)
      .sort((a, b) => a.viewCount - b.viewCount)
      .slice(0, Math.max(5, Math.floor(videos.length * 0.1)));
    
    // Helper function to extract real hashtags from text
    const extractHashtags = (text: string): string[] => {
      // Match hashtags: # followed by letters, numbers, or underscores (no spaces)
      const hashtagRegex = /#[\w\u0600-\u06FF]+/g;
      const matches = text.match(hashtagRegex);
      return matches ? matches.map(tag => tag.toLowerCase()) : [];
    };
    
    // Extract all real hashtags and their frequency + views
    const hashtagStats = new Map<string, { count: number; totalViews: number }>();
    videos.forEach((video) => {
      // Extract from title
      const titleHashtags = extractHashtags(video.title);
      titleHashtags.forEach((hashtag) => {
        const current = hashtagStats.get(hashtag) || { count: 0, totalViews: 0 };
        hashtagStats.set(hashtag, {
          count: current.count + 1,
          totalViews: current.totalViews + video.viewCount,
        });
      });
      
      // Extract from description if available
      if (video.description) {
        const descHashtags = extractHashtags(video.description);
        descHashtags.forEach((hashtag) => {
          const current = hashtagStats.get(hashtag) || { count: 0, totalViews: 0 };
          hashtagStats.set(hashtag, {
            count: current.count + 1,
            totalViews: current.totalViews + video.viewCount,
          });
        });
      }
    });
    
    // Find most effective hashtags (by average views)
    const effectiveHashtags = Array.from(hashtagStats.entries())
      .map(([tag, stats]) => ({
        tag,
        count: stats.count,
        avgViews: stats.totalViews / stats.count,
      }))
      .filter(h => h.count >= 2) // Only hashtags used at least twice
      .sort((a, b) => b.avgViews - a.avgViews)
      .slice(0, 10);
    
    // Analyze publishing patterns
    const hourlyPerformance = new Map<number, { count: number; totalViews: number }>();
    videos.forEach((video) => {
      const hour = new Date(video.publishedAt).getHours();
      const current = hourlyPerformance.get(hour) || { count: 0, totalViews: 0 };
      hourlyPerformance.set(hour, {
        count: current.count + 1,
        totalViews: current.totalViews + video.viewCount,
      });
    });
    
    const bestPublishingTimes = Array.from(hourlyPerformance.entries())
      .map(([hour, stats]) => ({
        hour,
        count: stats.count,
        avgViews: stats.totalViews / stats.count,
      }))
      .filter(h => h.count >= 2)
      .sort((a, b) => b.avgViews - a.avgViews)
      .slice(0, 5);
    
    return {
      avgViews,
      totalViews,
      topPerformers,
      underPerformers,
      effectiveHashtags,
      bestPublishingTimes,
      hashtagCount: hashtagStats.size,
    };
  }, [data.videos]);

  return (
    <div className="space-y-6 font-apple">
      {/* Research Overview */}
      <section className="tab-card p-4">
        <h2 className="section-title mb-3 font-bold">Research Overview</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            label="Rata-rata Views"
            value={Math.round(researchMetrics.avgViews).toLocaleString()}
            icon="📊"
          />
          <StatCard
            label="Video High Performer"
            value={researchMetrics.topPerformers.length.toString()}
            icon="🚀"
          />
          <StatCard
            label="Unique Hashtags"
            value={researchMetrics.hashtagCount.toString()}
            icon="🏷️"
          />
        </div>
      </section>

      {/* Top Performing Videos */}
      <section className="tab-card p-4">
        <h2 className="section-title mb-3 font-bold">🏆 Video Performa Terbaik</h2>
        <p className="text-sm text-gray-600 mb-4">
          Video dengan views di atas rata-rata, analisis untuk menemukan pola kesuksesan
        </p>
        <div className="space-y-3">
          {researchMetrics.topPerformers.slice(0, 5).map((video, idx) => (
            <div
              key={video.id}
              className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-2">
                    {video.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <strong>{video.viewCount.toLocaleString()}</strong> views
                    </span>
                    {video.tags && video.tags.length > 0 && (
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        {video.tags.length} tags
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Most Effective Hashtags */}
      {researchMetrics.effectiveHashtags.length > 0 && (
        <section className="tab-card p-4">
          <h2 className="section-title mb-3 font-bold">💎 Hashtag Paling Efektif</h2>
          <p className="text-sm text-gray-600 mb-4">
            Hashtag real dari title & description yang menghasilkan rata-rata views tertinggi (minimal digunakan 2x)
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {researchMetrics.effectiveHashtags.map((hashtag, idx) => (
              <div
                key={hashtag.tag}
                className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-purple-700">
                    {hashtag.tag}
                  </span>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                    {idx + 1}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Digunakan: <strong>{hashtag.count}x</strong></span>
                  <span>Avg: <strong>{Math.round(hashtag.avgViews).toLocaleString()}</strong> views</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Best Publishing Times */}
      {researchMetrics.bestPublishingTimes.length > 0 && (
        <section className="tab-card p-4">
          <h2 className="section-title mb-3 font-bold">⏰ Waktu Upload Terbaik</h2>
          <p className="text-sm text-gray-600 mb-4">
            Jam upload yang menghasilkan rata-rata views tertinggi
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {researchMetrics.bestPublishingTimes.map((time, idx) => (
              <div
                key={time.hour}
                className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg text-center"
              >
                <div className="text-2xl font-bold text-blue-700 mb-1">
                  {time.hour.toString().padStart(2, '0')}:00
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>Video: <strong>{time.count}</strong></div>
                  <div>Avg: <strong>{Math.round(time.avgViews).toLocaleString()}</strong> views</div>
                </div>
                {idx === 0 && (
                  <div className="mt-2 text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-full inline-block">
                    Terbaik
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Content Recommendations */}
      <section className="tab-card p-4">
        <h2 className="section-title mb-3 font-bold">💡 Rekomendasi Berdasarkan Research</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <RecommendationCard
            title="Optimasi Hashtag"
            icon="🏷️"
            recommendation={
              researchMetrics.effectiveHashtags.length > 0
                ? `Gunakan hashtag seperti ${researchMetrics.effectiveHashtags[0].tag} yang terbukti meningkatkan views hingga ${Math.round(researchMetrics.effectiveHashtags[0].avgViews).toLocaleString()} rata-rata per video.`
                : "Tambahkan lebih banyak hashtag konsisten pada video Anda untuk meningkatkan discoverability."
            }
          />
          <RecommendationCard
            title="Strategi Upload"
            icon="⏰"
            recommendation={
              researchMetrics.bestPublishingTimes.length > 0
                ? `Upload video sekitar jam ${researchMetrics.bestPublishingTimes[0].hour}:00 untuk hasil optimal berdasarkan data historis.`
                : "Analisis lebih banyak video untuk mendapatkan insight waktu upload terbaik."
            }
          />
          <RecommendationCard
            title="Analisis Kompetitor"
            icon="🔍"
            recommendation="Pelajari pola judul dan thumbnail dari video top performer untuk diterapkan pada konten baru."
          />
          <RecommendationCard
            title="Konsistensi Konten"
            icon="📈"
            recommendation={`Pertahankan kualitas seperti video top performer yang menghasilkan ${Math.round(researchMetrics.topPerformers[0]?.viewCount || 0).toLocaleString()} views.`}
          />
        </div>
      </section>

      {/* Video Needs Improvement */}
      {researchMetrics.underPerformers.length > 0 && (
        <section className="tab-card p-4">
          <h2 className="section-title mb-3 font-bold">📉 Video yang Perlu Peningkatan</h2>
          <p className="text-sm text-gray-600 mb-4">
            Video dengan views di bawah 50% rata-rata - pertimbangkan untuk optimasi metadata atau promosi ulang
          </p>
          <div className="space-y-2">
            {researchMetrics.underPerformers.slice(0, 5).map((video) => (
              <div
                key={video.id}
                className="p-3 bg-gray-50 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-medium text-gray-700 text-sm line-clamp-1 flex-1">
                    {video.title}
                  </h3>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {video.viewCount.toLocaleString()} views
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{icon}</span>
        <div className="text-sm font-medium text-slate-600">{label}</div>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function RecommendationCard({
  title,
  icon,
  recommendation,
}: {
  title: string;
  icon: string;
  recommendation: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-gray-50 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{icon}</span>
        <div className="font-semibold text-slate-900">{title}</div>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{recommendation}</p>
    </div>
  );
}
