import { useMemo, useState } from 'react';
import { HeaderWithSettings } from '../../components/HeaderWithSettings';
import { FooterWithSettings } from '../../components/FooterWithSettings';
import { SEO } from '../../components/SEO';
import { useSiteSettings } from '../../hooks/api/useSettings';
import { usePages } from '../../hooks/api/usePages';
import { useNews } from '../../hooks/api/useNews';
import { useGallery } from '../../hooks/api/useGallery';
import { useAlumniShowcase } from '../../hooks/api/useAlumni';
import type { AlumniSubmissionType } from '../../lib/services/alumni';
import {
  filterAlumniGallery,
  filterAlumniNews,
  resolveAlumniCmsContent,
} from './alumniContentParser';
import { AlumniHeroSection } from './components/AlumniHeroSection';
import { AlumniAboutAndPillarsSection } from './components/AlumniAboutAndPillarsSection';
import { AlumniStoriesSection } from './components/AlumniStoriesSection';
import { AlumniGalleryAgendaSection } from './components/AlumniGalleryAgendaSection';
import { AlumniGiveBackSection } from './components/AlumniGiveBackSection';
import { AlumniSubmissionForm } from './components/AlumniSubmissionForm';
import { AlumniContactClosingSection } from './components/AlumniContactClosingSection';

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export const AlumniPage = () => {
  const { get } = useSiteSettings();
  const { queryBySlug } = usePages();
  const { queryAll: newsQuery } = useNews();
  const { queryAll: galleryQuery } = useGallery();
  const alumniShowcaseQuery = useAlumniShowcase();

  const alumniPageQuery = queryBySlug('alumni-profil');

  const [formMode, setFormMode] = useState<AlumniSubmissionType>('update');
  const [selectedInterest, setSelectedInterest] = useState('');
  const [triggerSeq, setTriggerSeq] = useState(0);

  const schoolName = get('school_name') || 'MAN 2 Lombok Timur';
  const showcaseData = alumniShowcaseQuery.data;

  const parsedCms = useMemo(
    () => resolveAlumniCmsContent(showcaseData, alumniPageQuery.data),
    [showcaseData, alumniPageQuery.data]
  );

  const { matched: alumniNews } = useMemo(
    () =>
      filterAlumniNews(newsQuery.data || [], {
        includedIds: showcaseData?.includedNewsIds,
        excludedIds: showcaseData?.excludedNewsIds,
      }),
    [newsQuery.data, showcaseData?.includedNewsIds, showcaseData?.excludedNewsIds]
  );

  const { matched: alumniGallery, years: galleryYears } = useMemo(
    () =>
      filterAlumniGallery(galleryQuery.data || [], {
        includedIds: showcaseData?.includedGalleryIds,
        excludedIds: showcaseData?.excludedGalleryIds,
      }),
    [galleryQuery.data, showcaseData?.includedGalleryIds, showcaseData?.excludedGalleryIds]
  );

  const handleGoToUpdate = () => {
    setFormMode('update');
    setTriggerSeq((n) => n + 1);
    scrollToSection('form-alumni');
  };

  const handleShareStory = () => {
    setFormMode('story');
    setTriggerSeq((n) => n + 1);
    scrollToSection('form-alumni');
  };

  const handleSelectContribution = (topic: string) => {
    setFormMode('contribution');
    setSelectedInterest(topic);
    setTriggerSeq((n) => n + 1);
    scrollToSection('form-alumni');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F2] dark:bg-background-dark transition-colors duration-300">
      <SEO
        title="Alumni MAN 2 Lombok Timur"
        description="Halaman resmi Keluarga Besar Alumni MAN 2 Lombok Timur: cerita inspiratif, kabar alumni, dokumentasi reuni, wadah Alumni Berbagi, dan pembaruan data lulusan."
        keywords="Alumni MAN 2 Lombok Timur, Ikatan Alumni MAN 2 Lotim, Kabar Alumni MAN 2 Lombok Timur, Alumni Berbagi MAN 2 Lotim"
        url="https://mandualotim.sch.id/alumni"
        imageUrl="/hero-building.webp"
      />

      <HeaderWithSettings />

      <main className="flex-1">
        {/* 1. Hero Editorial */}
        <AlumniHeroSection
          schoolName={schoolName}
          heroTitle={parsedCms.heroTitle}
          heroSubtitle={parsedCms.heroSubtitle}
          heroImageUrl={parsedCms.heroImageUrl}
          onExploreClick={() => scrollToSection('tentang-alumni')}
          onUpdateDataClick={handleGoToUpdate}
        />

        {/* 2. Tentang Alumni + 3. Pilar / Angka Terverifikasi */}
        <AlumniAboutAndPillarsSection
          schoolName={schoolName}
          aboutHtml={parsedCms.aboutHtml}
          hasCustomAbout={parsedCms.hasCustomAbout}
          metrics={parsedCms.metrics}
          onGoToSubmission={handleGoToUpdate}
        />

        {/* 4. Cerita Inspiratif + 5. Kabar & Berita Alumni */}
        <AlumniStoriesSection
          stories={parsedCms.stories}
          alumniNews={alumniNews}
          isLoadingNews={newsQuery.isLoading}
          onShareStoryClick={handleShareStory}
        />

        {/* 6. Dokumentasi Reuni & Jejak Angkatan + 8. Agenda */}
        <AlumniGalleryAgendaSection
          galleryItems={alumniGallery}
          years={galleryYears}
          agendas={parsedCms.agendas}
          isLoadingGallery={galleryQuery.isLoading}
          onCoordinateReunion={() =>
            handleSelectContribution('Koordinasi Reuni & Temu Alumni')
          }
        />

        {/* 7. Alumni Berbagi / Kontribusi */}
        <AlumniGiveBackSection onSelectContribution={handleSelectContribution} />

        {/* 9. Formulir Pembaruan Data & Pendaftaran Kontribusi */}
        <AlumniSubmissionForm
          mode={formMode}
          selectedInterest={selectedInterest}
          triggerSeq={triggerSeq}
          onModeChange={setFormMode}
        />

        {/* 10. Hubungi Pengelola Alumni + 11. Penutup Editorial */}
        <AlumniContactClosingSection
          schoolName={schoolName}
          address={get('address') || 'Jl. Desa Beririjarak Kec. Wanasaba'}
          districtCity={get('district_city') || 'Lombok Timur'}
          province={get('province') || 'Nusa Tenggara Barat'}
          postalCode={get('postal_code') || '83651'}
          phone={get('phone')}
          email={get('email')}
          facebookUrl={get('facebook_url')}
          instagramUrl={get('instagram_url')}
          youtubeUrl={get('youtube_url')}
          onGoToForm={handleGoToUpdate}
        />
      </main>

      <FooterWithSettings />
    </div>
  );
};
