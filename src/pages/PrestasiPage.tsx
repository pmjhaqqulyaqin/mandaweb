import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, Calendar, Filter, Layers, Search, Sparkles, Trophy, RotateCcw } from 'lucide-react';
import { EditorialEmptyState, PageHero } from '@/ui';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { SEO } from '../components/SEO';
import { AchievementShowcaseCard } from '../components/achievements/AchievementShowcaseBlocks';
import { useAchievements } from '../hooks/api/useAchievements';
import { type AchievementItem } from '../lib/services/achievements';

export const PrestasiPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { queryAll } = useAchievements();
  const allItems = queryAll.data;

  const activeCategory = searchParams.get('kategori') || 'Semua';
  const activeLevel = searchParams.get('tingkat') || 'Semua';
  const activeYear = searchParams.get('tahun') || 'Semua';
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [groupByYear, setGroupByYear] = useState(false);

  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(allItems.map((i) => i.category).filter(Boolean)));
    return ['Semua', ...cats];
  }, [allItems]);

  const availableLevels = useMemo(() => {
    const order = ['Internasional', 'Nasional', 'Provinsi', 'Kabupaten/Kota', 'Sekolah/Madrasah'];
    const lvls = Array.from(new Set(allItems.map((i) => i.level).filter(Boolean)));
    lvls.sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return ['Semua', ...lvls];
  }, [allItems]);

  const availableYears = useMemo(() => {
    const yrs = Array.from(new Set(allItems.map((i) => String(i.year)).filter(Boolean)));
    yrs.sort((a, b) => Number(b) - Number(a));
    return ['Semua', ...yrs];
  }, [allItems]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'Semua') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSearchParams(new URLSearchParams());
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeCategory !== 'Semua' && item.category !== activeCategory) return false;
      if (activeLevel !== 'Semua' && item.level !== activeLevel) return false;
      if (activeYear !== 'Semua' && String(item.year) !== activeYear) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.competitionName.toLowerCase().includes(q) ||
        item.rankAward.toLowerCase().includes(q) ||
        item.participantName.toLowerCase().includes(q) ||
        item.coachName.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [allItems, activeCategory, activeLevel, activeYear, searchQuery]);

  const isFiltered =
    activeCategory !== 'Semua' ||
    activeLevel !== 'Semua' ||
    activeYear !== 'Semua' ||
    searchQuery.trim() !== '';

  // Editorial hierarchy: Spotlight Hero Card -> Horizontal Pair -> Grid Showcase
  const featuredSpotlight = useMemo(() => {
    if (isFiltered || groupByYear || filteredItems.length === 0) return null;
    return filteredItems.find((i) => i.isFeatured) || filteredItems[0];
  }, [filteredItems, isFiltered, groupByYear]);

  const afterFeatured = useMemo(() => {
    if (!featuredSpotlight) return filteredItems;
    return filteredItems.filter((i) => i.id !== featuredSpotlight.id);
  }, [filteredItems, featuredSpotlight]);

  const horizontalPair = !isFiltered && !groupByYear ? afterFeatured.slice(0, 2) : [];
  const remainingGrid = !isFiltered && !groupByYear ? afterFeatured.slice(2) : filteredItems;

  const groupedYears = useMemo(() => {
    const map = new Map<number, AchievementItem[]>();
    for (const item of filteredItems) {
      const y = Number(item.year) || new Date().getFullYear();
      if (!map.has(y)) map.set(y, []);
      map.get(y)!.push(item);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filteredItems]);

  const statsSummary = useMemo(() => {
    const total = allItems.length;
    const nasionalAtas = allItems.filter((i) =>
      ['nasional', 'internasional'].includes((i.level || '').toLowerCase())
    ).length;
    const terhubungBerita = allItems.filter((i) => i.hasActiveNews).length;
    return { total, nasionalAtas, terhubungBerita };
  }, [allItems]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark transition-colors duration-300">
      <SEO
        title="Kejuaraan & Prestasi"
        description="Etalase capaian kejuaraan dan prestasi akademik maupun nonakademik peserta didik MAN 2 Lombok Timur."
      />
      <HeaderWithSettings />

      <main className="flex-1 pb-16 sm:pb-20">
        <PageHero
          eyebrow="Etalase Capaian Madrasah"
          title="Kejuaraan & Prestasi"
          subtitle="Rekam jejak autentik capaian peserta didik MAN 2 Lombok Timur di bidang sains, bahasa, keagamaan, olahraga, riset, dan kelulusan perguruan tinggi. Klik kartu atau foto mana pun untuk membaca kisah lengkapnya."
          icon={<Trophy className="w-3.5 h-3.5" />}
          breadcrumbs={[{ label: 'Kejuaraan & Prestasi' }]}
          rightSlot={
            !queryAll.isLoading && statsSummary.total > 0 ? (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 bg-white/10 border border-white/20 rounded-2xl p-3 sm:p-4 backdrop-blur-sm text-left min-w-[260px]">
                <div>
                  <div className="text-xl sm:text-2xl font-heading font-extrabold text-white">
                    {statsSummary.total}
                  </div>
                  <div className="text-[11px] text-[#E8F1EA]/85 leading-tight mt-0.5">
                    Prestasi Tercatat
                  </div>
                </div>
                <div className="border-l border-white/15 pl-3">
                  <div className="text-xl sm:text-2xl font-heading font-extrabold text-[#FDE68A]">
                    {statsSummary.nasionalAtas}
                  </div>
                  <div className="text-[11px] text-[#E8F1EA]/85 leading-tight mt-0.5">
                    Skala Nasional+
                  </div>
                </div>
                <div className="border-l border-white/15 pl-3">
                  <div className="text-xl sm:text-2xl font-heading font-extrabold text-[#A7F3D0]">
                    {statsSummary.terhubungBerita}
                  </div>
                  <div className="text-[11px] text-[#E8F1EA]/85 leading-tight mt-0.5">
                    Liputan Berita
                  </div>
                </div>
              </div>
            ) : undefined
          }
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-8">
          {queryAll.isLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-24 rounded-2xl bg-white border border-border-light" />
              <div className="h-[340px] rounded-3xl bg-white border border-border-light" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="h-72 rounded-2xl bg-white border border-border-light" />
                <div className="h-72 rounded-2xl bg-white border border-border-light" />
                <div className="h-72 rounded-2xl bg-white border border-border-light" />
              </div>
            </div>
          ) : (
            <>
              {/* Editorial Filter & View Switcher */}
              <section
                aria-label="Filter daftar prestasi"
                className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-4 sm:p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                  {/* Category Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                    {availableCategories.map((cat) => {
                      const isActive = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => updateParam('kategori', cat)}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B] ${
                            isActive
                              ? 'bg-[#145C3B] text-white shadow-sm'
                              : 'bg-[#F6F7F2] dark:bg-background-dark text-text-secondary dark:text-text-darkSecondary hover:bg-[#E8F1EA] hover:text-[#145C3B]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full lg:w-72 shrink-0">
                    <Search
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari lomba, siswa, pembina..."
                      aria-label="Cari prestasi"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium text-text-primary dark:text-text-darkPrimary bg-[#F6F7F2] dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-[#145C3B]/30 focus:border-[#145C3B]"
                    />
                  </div>
                </div>

                {/* Secondary Controls: Level, Year & View Mode */}
                <div className="pt-3 border-t border-border-light dark:border-border-dark flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary dark:text-text-darkSecondary">
                      <Filter className="w-3.5 h-3.5 text-[#145C3B]" aria-hidden="true" />
                      <span>Tingkat:</span>
                      <select
                        value={activeLevel}
                        onChange={(e) => updateParam('tingkat', e.target.value)}
                        aria-label="Filter tingkat kompetisi"
                        className="h-9 px-2.5 rounded-lg border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-xs font-bold text-text-primary dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]/30"
                      >
                        {availableLevels.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl === 'Semua' ? 'Semua Tingkat' : lvl}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary dark:text-text-darkSecondary">
                      <Calendar className="w-3.5 h-3.5 text-[#145C3B]" aria-hidden="true" />
                      <span>Tahun:</span>
                      <select
                        value={activeYear}
                        onChange={(e) => updateParam('tahun', e.target.value)}
                        aria-label="Filter tahun pelaksanaan"
                        className="h-9 px-2.5 rounded-lg border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-xs font-bold text-text-primary dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]/30"
                      >
                        {availableYears.map((y) => (
                          <option key={y} value={y}>
                            {y === 'Semua' ? 'Semua Tahun' : y}
                          </option>
                        ))}
                      </select>
                    </label>

                    {isFiltered && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGroupByYear((v) => !v)}
                      aria-pressed={groupByYear}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        groupByYear
                          ? 'bg-[#E8F1EA] text-[#145C3B] border-[#26764F]/40'
                          : 'bg-[#F6F7F2] dark:bg-background-dark text-text-secondary border-border-light dark:border-border-dark hover:border-[#26764F]/40'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{groupByYear ? 'Linimasa per Tahun: Aktif' : 'Kelompokkan per Tahun'}</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* Content Showcase */}
              {filteredItems.length === 0 ? (
                <EditorialEmptyState
                  title={allItems.length === 0 ? 'Belum Ada Data Prestasi' : 'Prestasi Tidak Ditemukan'}
                  description={
                    allItems.length === 0
                      ? 'Dokumentasi kejuaraan dan prestasi peserta didik akan tampil di etalase ini setelah dipublikasikan oleh tim pengelola.'
                      : 'Tidak ada capaian prestasi yang sesuai dengan filter kategori, tingkat, atau kata kunci yang dipilih.'
                  }
                  icon={<Award className="w-6 h-6" />}
                  action={
                    isFiltered ? (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="px-5 py-2.5 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-bold transition-colors"
                      >
                        Tampilkan Semua Prestasi
                      </button>
                    ) : (
                      <Link
                        to="/news"
                        className="px-5 py-2.5 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-bold transition-colors"
                      >
                        Lihat Berita Madrasah
                      </Link>
                    )
                  }
                />
              ) : groupByYear ? (
                <div className="space-y-10">
                  {groupedYears.map(([year, list]) => (
                    <section key={year} aria-labelledby={`year-heading-${year}`} className="space-y-4">
                      <div className="flex items-center gap-3 pb-2 border-b border-border-light dark:border-border-dark">
                        <span className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-[#145C3B] text-white font-heading font-extrabold text-sm">
                          {year}
                        </span>
                        <h2
                          id={`year-heading-${year}`}
                          className="font-heading font-bold text-base sm:text-lg text-text-primary dark:text-text-darkPrimary"
                        >
                          Capaian Tahun {year} ({list.length})
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {list.map((item) => (
                          <AchievementShowcaseCard key={item.id} item={item} variant="horizontal" />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Spotlight Hero Achievement */}
                  {featuredSpotlight && (
                    <section aria-label="Sorotan prestasi utama">
                      <AchievementShowcaseCard item={featuredSpotlight} variant="featured" />
                    </section>
                  )}

                  {/* Horizontal Editorial Pair */}
                  {horizontalPair.length > 0 && (
                    <section aria-label="Prestasi sorotan lainnya" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {horizontalPair.map((item) => (
                        <AchievementShowcaseCard key={item.id} item={item} variant="horizontal" />
                      ))}
                    </section>
                  )}

                  {/* Varied Editorial Grid */}
                  {remainingGrid.length > 0 && (
                    <section aria-label="Daftar capaian prestasi" className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-heading font-extrabold text-lg sm:text-xl text-text-primary dark:text-text-darkPrimary flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-[#145C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
                          <span>
                            {isFiltered ? `Hasil Filter (${remainingGrid.length})` : 'Arsip Prestasi Peserta Didik'}
                          </span>
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                        {remainingGrid.map((item) => (
                          <AchievementShowcaseCard key={item.id} item={item} variant="grid" />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <FooterWithSettings />
    </div>
  );
};
