import { Footer } from '@/ui/components/Footer';
import { useSiteSettings } from '../hooks/api/useSettings';
import { resolveAssetUrl } from '../lib/api';

export const FooterWithSettings = () => {
  const { get, getRelatedWebsites } = useSiteSettings();
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || undefined;

  return (
    <Footer
      schoolName={get('school_name') || undefined}
      schoolSubtitle={get('school_subtitle') || undefined}
      address={get('address') || undefined}
      districtCity={get('district_city') || undefined}
      province={get('province') || undefined}
      postalCode={get('postal_code') || undefined}
      phone={get('phone') || undefined}
      email={get('email') || undefined}
      npsn={get('npsn') || undefined}
      nsm={get('nsm') || undefined}
      accreditation={get('accreditation') || undefined}
      logoUrl={resolvedLogo}
      facebookUrl={get('facebook_url') || undefined}
      twitterUrl={get('twitter_url') || undefined}
      instagramUrl={get('instagram_url') || undefined}
      youtubeUrl={get('youtube_url') || undefined}
      tiktokUrl={get('tiktok_url') || undefined}
      relatedWebsites={getRelatedWebsites()}
      footerCreditText={get('footer_credit_text') || undefined}
    />
  );
};
