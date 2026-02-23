export function Alert({ type, msg, onClose }) {
  if (!msg) return null;
  const styles = {
    error: "bg-red-500/10 border-red-500/30 text-red-400",
    success: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    info: "bg-sky-500/10 border-sky-500/30 text-sky-400",
  };
  return (
    <div
      className={`border rounded-xl px-4 py-3 mb-5 flex justify-between items-start text-sm ${styles[type] || styles.info}`}
    >
      <span>{msg}</span>
      <button
        onClick={onClose}
        className="ml-4 opacity-60 hover:opacity-100 text-lg leading-none mt-0.5"
      >
        ×
      </button>
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-zinc-200 dark:border-zinc-700" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-sky-500 animate-spin" />
      </div>
    </div>
  );
}

export function Badge({ text, color = "blue" }) {
  const map = {
    blue: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    purple: "bg-violet-500/10 text-violet-400 border border-violet-500/20",
    gray: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[color] || map.blue}`}
    >
      {text}
    </span>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Input({ label, error, ...props }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <input
        className={`w-full rounded-xl px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500
          text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600
          ${error ? "border-red-400 dark:border-red-500/50" : "border-zinc-200 dark:border-zinc-700"}`}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, ...props }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <textarea
        className={`w-full rounded-xl px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 resize-none
          text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600
          ${error ? "border-red-400 dark:border-red-500/50" : "border-zinc-200 dark:border-zinc-700"}`}
        rows={3}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

export function Select({ label, options, error, ...props }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <select
        className={`w-full rounded-xl px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/50 border transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500
          text-zinc-900 dark:text-zinc-100
          ${error ? "border-red-400 dark:border-red-500/50" : "border-zinc-200 dark:border-zinc-700"}`}
        {...props}
      >
        <option value="">— Select Patient —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

export function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-zinc-900";
  const variants = {
    primary:
      "bg-sky-500 text-white hover:bg-sky-400 active:scale-[0.97] focus:ring-sky-500",
    secondary:
      "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 focus:ring-zinc-400",
    success:
      "bg-emerald-500 text-white hover:bg-emerald-400 active:scale-[0.97] focus:ring-emerald-500",
    danger:
      "bg-red-500 text-white hover:bg-red-400 active:scale-[0.97] focus:ring-red-500",
    outline:
      "border border-sky-500/40 text-sky-500 hover:bg-sky-500/10 focus:ring-sky-500",
    ghost:
      "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:ring-zinc-400",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="text-center py-20">
      <div className="text-4xl mb-4 opacity-40">{icon}</div>
      <p className="font-medium text-zinc-600 dark:text-zinc-400">{title}</p>
      {subtitle && (
        <p className="text-sm mt-1 text-zinc-400 dark:text-zinc-600">
          {subtitle}
        </p>
      )}
    </div>
  );
}
