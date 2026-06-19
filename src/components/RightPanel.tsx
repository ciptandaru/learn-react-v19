export default function RightPanel() {
  return (
    <div className="flex flex-col gap-6">
      {/* Project Status */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
        <h3 className="text-xl font-semibold text-on-surface mb-4">Project Status</h3>
        <div className="flex flex-col gap-6">
          <ProgressItem label="Alpha Launch" value={82} color="bg-primary" textColor="text-primary" />
          <ProgressItem label="Beta Content" value={45} color="bg-secondary" textColor="text-secondary" />
          <ProgressItem label="Compliance Audit" value={12} color="bg-error" textColor="text-error" />
        </div>
      </div>

      {/* Team Availability */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
        <h3 className="text-xl font-semibold text-on-surface mb-4">Team Availability</h3>
        <div className="flex flex-col gap-4">
          <TeamMember name="Sarah Chen" status="In a Meeting" statusColor="bg-secondary" />
          <TeamMember name="Marcus Thorne" status="Available" statusColor="bg-primary" />
          <TeamMember name="Elena Rodriguez" status="Focus Mode" statusColor="bg-error" />
        </div>
      </div>

      {/* Hint */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-primary text-xl shrink-0 mt-0.5">lightbulb</span>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            <strong className="text-on-surface">React 19 Demo:</strong> Centang task — checkbox langsung berubah (useOptimistic).
            Ada 20% kemungkinan server gagal, checkbox otomatis rollback.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProgressItem({ label, value, color, textColor }: { label: string; value: number; color: string; textColor: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between font-mono text-xs">
        <span className="text-on-surface font-medium">{label}</span>
        <span className={`${textColor} font-bold`}>{value}%</span>
      </div>
      <div className="w-full bg-surface-variant h-1.5 rounded-full overflow-hidden">
        <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function TeamMember({ name, status, statusColor }: { name: string; status: string; statusColor: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-surface-variant border border-outline-variant flex items-center justify-center">
        <span className="material-symbols-outlined text-on-surface-variant text-[18px]">person</span>
      </div>
      <div className="flex-1">
        <p className="font-mono text-xs text-on-surface font-medium">{name}</p>
        <p className="font-mono text-[10px] text-on-surface-variant">{status}</p>
      </div>
      <div className={`w-2 h-2 rounded-full ${statusColor}`} />
    </div>
  );
}
