import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { getColorMeta, getLocalTodayKey } from '../utils/theme.js';
import { TrendBarChart } from '../components/Charts.jsx';
import HabitIcon from '../components/HabitIcon.jsx';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('weekly');
  const [anchorDate, setAnchorDate] = useState(getLocalTodayKey());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/api/reports/period?type=${reportType}&date=${anchorDate}`);
      setReport(res);
    } finally {
      setLoading(false);
    }
  }, [reportType, anchorDate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  function exportCsv() {
    if (!report) return;
    const headers = ['Habit', 'Category', 'Frequency', 'Achieved', 'Expected', 'Completion %', 'Active Days'];
    const rows = report.habitReports.map((h) => [
      `"${h.title.replaceAll('"', '""')}"`,
      h.category,
      h.goalFrequency,
      h.achievedUnits,
      h.expectedUnits,
      `${h.completionPct}%`,
      h.activeDays,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitflow-${report.type}-report-${report.startKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main style={{ padding: '24px 0 56px' }}>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 18,
          }}
        >
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Progress Reports</h1>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                setReportType('weekly');
                setAnchorDate(getLocalTodayKey());
              }}
              className={reportType === 'weekly' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => {
                setReportType('monthly');
                setAnchorDate(getLocalTodayKey());
              }}
              className={reportType === 'monthly' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            >
              Monthly
            </button>
            <button type="button" onClick={exportCsv} disabled={!report} className="btn btn-secondary btn-sm">
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* Period Navigation */}
        <div
          className="card"
          style={{
            padding: '12px 18px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <button
            type="button"
            disabled={!report}
            onClick={() => setAnchorDate(report.prevAnchor)}
            className="btn btn-secondary btn-sm"
          >
            <ChevronLeft size={15} /> Previous
          </button>

          <div className="font-display" style={{ fontSize: '1.08rem', fontWeight: 700 }}>
            {report?.periodLabel || 'Loading...'}
          </div>

          <button
            type="button"
            disabled={!report}
            onClick={() => setAnchorDate(report.nextAnchor)}
            className="btn btn-secondary btn-sm"
          >
            Next <ChevronRight size={15} />
          </button>
        </div>

        {loading || !report ? (
          <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 600 }}>
            Loading report...
          </div>
        ) : (
          <>
            <div className="grid-4" style={{ marginBottom: 20 }}>
              <div className="card" style={{ padding: '16px 18px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>Completion Rate</div>
                <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {report.avgCompletionPct}%
                </div>
              </div>

              <div className="card" style={{ padding: '16px 18px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>Check-Ins</div>
                <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                  {report.totalCheckIns}
                </div>
              </div>

              <div className="card" style={{ padding: '16px 18px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>Top Habit</div>
                <div style={{ fontSize: '0.96rem', fontWeight: 700 }}>
                  {report.topHabit ? report.topHabit.title : '—'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--emerald)', fontWeight: 600 }}>
                  {report.topHabit ? `${report.topHabit.completionPct}% hit` : ''}
                </div>
              </div>

              <div className="card" style={{ padding: '16px 18px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>Needs Focus</div>
                <div style={{ fontSize: '0.96rem', fontWeight: 700 }}>
                  {report.needsFocusHabit ? report.needsFocusHabit.title : '—'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--rose)', fontWeight: 600 }}>
                  {report.needsFocusHabit ? `${report.needsFocusHabit.completionPct}% hit` : ''}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.1rem' }}>
                {reportType === 'weekly' ? 'Daily Activity (Week)' : 'Daily Activity (Month)'}
              </h2>
              <TrendBarChart data={report.dailySeries} valueKey="completionRate" labelKey="label" height={180} />
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>Habit Breakdown</h2>

              {report.habitReports.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', margin: 0 }}>No habits in this period.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {report.habitReports.map((h) => {
                    const meta = getColorMeta(h.color);
                    return (
                      <div
                        key={h.habitId}
                        style={{
                          background: 'var(--bg)',
                          border: '1px solid var(--border)',
                          borderRadius: 12,
                          padding: '14px 16px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="icon-box" style={{ width: 34, height: 34, background: meta.soft, color: meta.main }}>
                              <HabitIcon icon={h.icon} size={17} />
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{h.title}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', textTransform: 'capitalize' }}>
                                {h.category} • {h.goalFrequency} • {h.activeDays} active days
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--ink)' }}>
                              {h.achievedUnits} / {h.expectedUnits} {h.unit}
                            </div>
                            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: meta.text }}>
                              {h.completionPct}%
                            </div>
                          </div>
                        </div>

                        <div style={{ height: 6, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${h.completionPct}%`,
                              height: '100%',
                              borderRadius: 999,
                              background: meta.main,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
