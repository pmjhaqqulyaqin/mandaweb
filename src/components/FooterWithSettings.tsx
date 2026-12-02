import { Footer } from '@/ui/components/Footer';
import { useSiteSettings } from '../hooks/api/useSettings';
import { resolveAssetUrl } from '../lib/api';

export const FooterWithSettings = () => {
  const { get, getRelatedWebsites } = useSiteSettings();
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || undefined;

  return (
    <Footer
      schoolName={get('school_name') || undefined}
      address={get('address') || undefined}
      phone={get('phone') || undefined}
      email={get('email') || undefined}
      logoUrl={resolvedLogo}
      facebookUrl={get('facebook_url') || undefined}
      twitterUrl={get('twitter_url') || undefined}
      instagramUrl={get('instagram_url') || undefined}
      youtubeUrl={get('youtube_url') || undefined}
      relatedWebsites={getRelatedWebsites()}
      footerCreditText={get('footer_credit_text') || undefined}
    />
  );
};
