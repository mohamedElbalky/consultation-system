export function TabNav({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 bg-zinc-100/80 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl p-1 mb-6 w-fit">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            active === t.id
              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm border border-zinc-200/80 dark:border-zinc-700/50"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50"
          }`}
        >
          <span>{t.icon}</span>
          <span>{t.label}</span>
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full tabular-nums ${
              active === t.id
                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                : "bg-zinc-200/70 dark:bg-zinc-700/70 text-zinc-400 dark:text-zinc-500"
            }`}
          >
            {t.count}
          </span>
        </button>
      ))}
    </div>
  );
}
