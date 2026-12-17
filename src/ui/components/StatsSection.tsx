export interface StatItem {
  id?: string | number;
  name: string;
  value: string;
}

const defaultStats: StatItem[] = [
  { id: 1, name: 'Peserta Didik Aktif', value: '—' },
  { id: 2, name: 'Pendidik & Tenaga Kependidikan', value: '—' },
  { id: 3, name: 'Rombongan Belajar', value: '—' },
  { id: 4, name: 'Status Akreditasi', value: 'A' },
];

export const StatsSection = ({ items }: { items?: StatItem[] }) => {
  const stats = items && items.length > 0 ? items : defaultStats;
  return (
    <section className="bg-white dark:bg-background-dark-elevated py-12 sm:py-16 border-y border-border-light dark:border-border-dark relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => (
            <div
              key={stat.id ?? idx}
              className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 text-center"
            >
              <dd className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#145C3B] dark:text-[#6EE7B7] tabular-nums">
                {stat.value}
              </dd>
              <dt className="mt-2 text-xs sm:text-sm font-medium text-text-secondary dark:text-text-darkSecondary">
                {stat.name}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
