/** Full-screen loading state: a rickshaw driving along a progress road. */
export function Loader({ label = "Driving into Karachi…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="loader fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-ink-900"
    >
      <p className="font-display text-3xl font-bold text-cream">Shakeel Haider</p>
      <div className="relative h-10 w-72 max-w-[80vw]">
        <div className="absolute inset-x-0 bottom-1 h-1.5 rounded-full bg-ink-600" />
        <div className="loader-road absolute inset-x-0 bottom-1 h-1.5 rounded-full" />
        <svg
          className="loader-rickshaw absolute bottom-2 h-8 w-12"
          viewBox="0 0 48 32"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="30" height="5" rx="2" fill="#1f1f24" />
          <rect x="8" y="11" width="26" height="12" rx="3" fill="#2f9e44" />
          <rect x="8" y="16" width="26" height="2.5" fill="#ffd166" />
          <path d="M34 13h6l3 7v3h-9z" fill="#2f9e44" />
          <circle cx="14" cy="25" r="4" fill="#111318" />
          <circle cx="38" cy="25" r="4" fill="#111318" />
          <circle cx="43" cy="17" r="1.5" fill="#fff3b0" />
        </svg>
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
