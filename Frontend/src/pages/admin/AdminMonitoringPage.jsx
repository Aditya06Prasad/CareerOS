import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../services/adminService';
import { formatDateShort } from '../../utils/formatters';

const SEVERITY_BADGE = {
  Critical: 'danger',
  High: 'danger',
  Medium: 'warning',
  Low: 'blue',
  Info: 'neutral',
};

export function AdminMonitoringPage() {
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    let active = true;
    adminService
      .getSecurityEvents(severityFilter)
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Failed to load security events',
            message: err.message,
            type: 'error',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [severityFilter, showToast]);

  const handleAcknowledge = async (eventId) => {
    try {
      const updated = await adminService.acknowledgeSecurityEvent(eventId);
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
      showToast({
        title: 'Event reviewed',
        message: `${updated.eventType} marked as Reviewed.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Monitoring &amp; Security Audit"
        description="Real-time authentication, governance audit logs, and platform security monitoring."
        badge={<Badge variant="success">Security Monitoring Active</Badge>}
      />

      {/* Cybersecurity Integration Point Banner */}
      <div className="card-surface p-5 border-dashed bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Cybersecurity Integration Contract (<code className="font-mono text-xs">security_events</code>)
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Captures BCrypt login successes/failures, blocked account attempts, registrations, and
              admin moderation actions. Ready for rate limiting, JWT hardening, and threat detection
              alerts from the Cybersecurity teammate.
            </p>
          </div>
        </div>
        <div className="w-full md:w-56 shrink-0">
          <FilterDropdown
            value={severityFilter}
            onChange={setSeverityFilter}
            options={[
              { value: 'all', label: 'All Severities' },
              { value: 'Info', label: 'Info' },
              { value: 'Medium', label: 'Medium' },
              { value: 'High', label: 'High' },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingState rows={5} label="Loading security audit log..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No security events found"
          description="No audit events match the selected severity filter."
          action={
            <Button variant="secondary" onClick={() => setSeverityFilter('all')}>
              Show All Events
            </Button>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Event Type</th>
                  <th className="py-3.5 px-4">Actor &amp; IP</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Severity</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-5 font-semibold text-xs text-[#111827]">
                      {ev.eventType}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="text-[#111827] font-medium">{ev.actorEmail}</p>
                      <p className="text-[#64748B] font-mono text-[11px]">{ev.ipAddress}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B] max-w-md">
                      {ev.description}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={SEVERITY_BADGE[ev.severity] || 'neutral'}>
                        {ev.severity}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">
                      {formatDateShort(ev.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={ev.status === 'Reviewed' ? 'success' : 'blue'}>
                        {ev.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {ev.status === 'Reviewed' ? (
                        <span className="inline-flex items-center gap-1 text-xs text-[#16A34A] font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Reviewed
                        </span>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAcknowledge(ev.id)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Reviewed
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
