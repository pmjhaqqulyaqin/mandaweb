import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenText,
  Calendar,
  Newspaper,
  PenLine,
  Quote,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { resolveAssetUrl } from '../../../lib/api';
import { EditorialEmptyState } from '../../../ui/components/EditorialEmptyState';
import type { CuratedAlumniStory } from '../alumniContentParser';

export interface AlumniStoriesSectionProps {
  stories: CuratedAlumniStory[];
  alumniNews: any[];
  isLoadingNews: boolean;
  onShareStoryClick: () => void;
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const AlumniStoriesSection = ({
  stories,
  alumniNews,
  isLoadingNews,
  onShareStoryClick,
}: AlumniStoriesSectionProps) => {
  const hasStories = stories.length > 0;
  const featuredStory = hasStories ? stories[0] : null;
  const secondaryStories = hasStories ? stories.slice(1, 4) : [];

  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark"
      aria-labelledby="alumni-stories-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 lg:space-y-16">
        {/* Section 4: Editorial Curated Alumni Stories */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
                Cerita &amp; Profil Alumni Inspiratif
              </span>
              <h2
                id="alumni-stories-heading"
                className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary tracking-tight"
              >
                Kisah Perjalanan Lulusan MAN 2 Lombok Timur
              </h2>
            </div>

            <button
              type="button"
              onClick={onShareStoryClick}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E8F1EA] hover:bg-[#DAE8DD] dark:bg-[#145C3B]/30 dark:hover:bg-[#145C3B]/45 text-[#145C3B] dark:text-[#A7F3D0] text-sm font-semibold transition-colors cursor-pointer self-start md:self-auto"
            >
              <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kirim Kisah Alumni</span>
            </button>
          </div>

          {hasStories && featuredStory ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Featured Lead Editorial Story */}
              <article className="lg:col-span-7 rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark overflow-hidden flex flex-col justify-between p-6 sm:p-8 shadow-sm">
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    {featuredStory.imageUrl ? (
                      <img
                        src={resolveAssetUrl(featuredStory.imageUrl)}
                        alt={featuredStory.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-border-light dark:border-border-dark"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-[#145C3B] text-white flex items-center justify-center font-heading font-bold text-lg">
                        {featuredStory.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#26764F] dark:text-[#6EE7B7]">
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Angkatan {featuredStory.gradYear}
                        {featuredStory.program ? ` • ${featuredStory.program}` : ''}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary leading-snug">
                        {featuredStory.name}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#68736C] dark:text-text-darkSecondary">
                        {featuredStory.roleOrAchievement}
                      </p>
                    </div>
                  </div>

                  <div className="relative pl-5 border-l-4 border-[#145C3B]">
                    <Quote className="w-4 h-4 text-[#145C3B] mb-2" aria-hidden="true" />
                    <p className="text-base sm:text-[17px] text-[#26352D] dark:text-text-darkPrimary leading-relaxed">
                      {featuredStory.quoteOrSummary}
                    </p>
                  </div>
                </div>
              </article>

              {/* Companion Curated Stories Column */}
              <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
                {secondaryStories.length > 0 ? (
                  secondaryStories.map((story) => (
                    <article
                      key={story.id}
                      className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-5 shadow-sm"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#26764F] dark:text-[#6EE7B7]">
                        Lulusan {story.gradYear}
                      </span>
                      <h4 className="mt-1 text-base font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                        {story.name}
                      </h4>
                      <p className="text-xs font-medium text-[#68736C] dark:text-text-darkSecondary">
                        {story.roleOrAchievement}
                      </p>
                      <p className="mt-2.5 text-sm text-[#404F47] dark:text-text-darkSecondary leading-relaxed line-clamp-3">
                        &ldquo;{story.quoteOrSummary}&rdquo;
                      </p>
                    </article>
                  ))
                ) : (
                  <div className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 h-full flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                        Kurasi Redaksi
                      </p>
                      <h4 className="mt-2 text-lg font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                        Bagikan Pengalaman Studi &amp; Karier Anda
                      </h4>
                      <p className="mt-2 text-sm text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                        Setiap perjalanan lulusan memiliki makna bagi peserta didik yang sedang
                        merintis cita-cita di madrasah.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onShareStoryClick}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline cursor-pointer"
                    >
                      <span>Tulis Pengajuan Kisah Alumni</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Honest CMS-ready editorial showcase when no verified stories are published yet */
            <div className="rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#A7F3D0] text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Kurasi Cerita Nyata Berpersetujuan
                </span>
                <h3 className="mt-3 text-xl sm:text-2xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary leading-snug">
                  Ruang Profil &amp; Kisah Alumni Terbuka untuk Setiap Angkatan
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                  Untuk menjaga keakuratan informasi dan privasi data pribadi lulusan, MAN 2 Lombok
                  Timur hanya menerbitkan profil atau kisah alumni yang telah dikonfirmasi serta
                  disetujui secara resmi oleh yang bersangkutan melalui Tim Humas Madrasah.
                </p>
                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={onShareStoryClick}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ajukan Cerita &amp; Profil Anda</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-5 sm:p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                  Bidang Kisah yang Dicari
                </p>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[#404F47] dark:text-text-darkSecondary">
                  <li className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#145C3B] mt-2 shrink-0" aria-hidden="true" />
                    <span>Pengalaman menempuh studi di PTN, PTKIN, atau beasiswa dalam/luar negeri.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#145C3B] mt-2 shrink-0" aria-hidden="true" />
                    <span>Perjalanan merintis profesi, riset, wirausaha mandiri, atau pengabdian daerah.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#145C3B] mt-2 shrink-0" aria-hidden="true" />
                    <span>Pesan semangat belajar dan pembentukan karakter untuk siswa madrasah masa kini.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Section 5: Kabar & Berita Alumni */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                Kabar &amp; Berita Alumni
              </span>
              <h3 className="mt-2 text-xl sm:text-2xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary">
                Liputan Kegiatan, Pelepasan, &amp; Kabar Lulusan
              </h3>
            </div>

            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline self-start sm:self-auto"
            >
              <span>Lihat Semua Berita Madrasah</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoadingNews ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark animate-pulse border border-border-light dark:border-border-dark"
                />
              ))}
            </div>
          ) : alumniNews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {alumniNews.slice(0, 6).map((article) => {
                const img = article.imageUrl ? resolveAssetUrl(article.imageUrl) : '';
                return (
                  <Link
                    key={article.id}
                    to={`/news/${article.id}`}
                    className="group rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-[#E8F1EA] dark:bg-[#0E442B]/40 overflow-hidden">
                        {img ? (
                          <img
                            src={img}
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#145C3B]/40">
                            <Newspaper className="w-10 h-10" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-center gap-2 text-xs text-[#68736C] dark:text-text-darkSecondary mb-2">
                          <Calendar className="w-3.5 h-3.5 text-[#26764F] dark:text-[#6EE7B7]" aria-hidden="true" />
                          <span>{formatDate(article.publishDate)}</span>
                        </div>
                        <h4 className="text-base sm:text-[17px] font-heading font-bold text-[#26352D] dark:text-text-darkPrimary group-hover:text-[#145C3B] transition-colors line-clamp-2">
                          {article.title}
                        </h4>
                        {article.excerpt && (
                          <p className="mt-2 text-sm text-[#68736C] dark:text-text-darkSecondary line-clamp-3 leading-relaxed">
                            {article.excerpt}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7]">
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EditorialEmptyState
              title="Belum Ada Berita Bertopik Alumni"
              description="Artikel reuni, pelepasan lulusan, maupun liputan capaian alumni yang diterbitkan Humas akan tampil otomatis di bagian ini."
              icon={<Newspaper className="w-6 h-6" aria-hidden="true" />}
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    to="/news"
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors"
                  >
                    <span>Jelajahi Berita Madrasah</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={onShareStoryClick}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-[#26352D] dark:text-text-darkPrimary text-sm font-semibold hover:bg-[#E8F1EA] transition-colors cursor-pointer"
                  >
                    <span>Kirim Kabar Alumni</span>
                  </button>
                </div>
              }
            />
          )}
        </div>
      </div>
    </section>
  );
};
