import { generateMeta } from '@/lib/seo';
import HeroSection from '@/components/public/HeroSection';
import ContactForm from '@/components/public/ContactForm';
import { SITE } from '@/lib/constants';
import { adminDb } from '@/lib/firebase/admin';
import { communityLinkOrDefault } from '@/lib/utils/communityLink';

export const metadata = generateMeta({
  title: 'Contact Us',
  description: `Get in touch with ${SITE.shortName}. Send us a message, find our address, or connect on social media.`,
  path: '/contact',
});

/**
 * The community invite is admin-editable, so it is read here rather than
 * hardcoded. The page stays statically prerendered — the settings PUT calls
 * revalidatePath('/contact'), so a new link appears on save without a
 * deploy, which is the point of making it editable at all.
 */
async function communityLink(): Promise<string> {
  try {
    const doc = await adminDb.collection('settings').doc('site').get();
    return communityLinkOrDefault(doc.data()?.whatsappCommunityUrl as string | undefined);
  } catch {
    // Settings unreachable is not a reason to break the contact page.
    return SITE.whatsappCommunity;
  }
}

const linkClass = 'py-1 font-semibold text-brand hover:underline';

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-display text-lg font-bold text-gray-900 dark:text-white">{label}</dt>
      <dd className="mt-1 leading-relaxed text-gray-600 dark:text-gray-400">{children}</dd>
    </div>
  );
}

export default async function ContactPage() {
  const whatsappUrl = await communityLink();

  return (
    <>
      <HeroSection
        title="Say hello"
        subtitle="Ask us about an event, joining the club or working together."
        image="/media/gallery/whatsapp/community-service/00000219-PHOTO-2024-12-16-13-59-05.jpg"
        imagePosition="50% 45%"
      />

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page grid gap-14 lg:grid-cols-[3fr_2fr] lg:gap-20">
          <ContactForm />
          <dl className="space-y-8 lg:pt-1">
            <Detail label="Email">
              <a href={`mailto:${SITE.email}`} className={linkClass}>{SITE.email}</a>
            </Detail>
            <Detail label="Meetings">{SITE.meetingSchedule}</Detail>
            <Detail label="Address">{SITE.address}</Detail>
            <Detail label="WhatsApp community">
              Our open community chat. Anyone is welcome, member or not.
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`mt-1 block w-fit ${linkClass}`}>Join the community</a>
            </Detail>
            <Detail label="Follow us">
              <span className="flex flex-wrap gap-x-6">
                <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram</a>
                <a href={SITE.social.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>LinkedIn</a>
                <a href={SITE.social.facebook} target="_blank" rel="noopener noreferrer" className={linkClass}>Facebook</a>
              </span>
            </Detail>
          </dl>
        </div>
      </section>
    </>
  );
}
