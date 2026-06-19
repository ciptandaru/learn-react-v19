export default function MetricsBar() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">task_alt</span>
          <span className="font-mono text-[10px] text-primary font-medium">+12% from last week</span>
        </div>
        <h3 className="text-on-surface-variant font-mono text-xs">Completed this week</h3>
        <p className="text-[32px] leading-[40px] tracking-tight font-semibold mt-1 text-on-surface">24</p>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <span className="material-symbols-outlined text-secondary bg-secondary/10 p-2 rounded-lg">event_busy</span>
          <span className="font-mono text-[10px] text-error font-medium">3 over budget</span>
        </div>
        <h3 className="text-on-surface-variant font-mono text-xs">Upcoming Deadlines</h3>
        <p className="text-[32px] leading-[40px] tracking-tight font-semibold mt-1 text-on-surface">08</p>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">speed</span>
        </div>
        <h3 className="text-on-surface-variant font-mono text-xs">System Efficiency</h3>
        <p className="text-[32px] leading-[40px] tracking-tight font-semibold mt-1 text-on-surface">94%</p>
        <div className="w-full bg-surface-variant h-1.5 rounded-full mt-4">
          <div className="bg-primary h-1.5 rounded-full transition-all duration-500" style={{ width: "94%" }} />
        </div>
      </div>
    </section>
  );
}
