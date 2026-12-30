import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageHero from "@/components/common/PageHero";
import Reveal from "@/components/common/Reveal";
import SocialLinks from "@/components/common/SocialLinks";
import ContactForm from "@/features/website/inquiry/ContactForm";
import { getSettings } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  return {
    title: "Contact",
    description: `Get in touch with ${
      settings.gymName || "our gym"
    }. Find our address, phone number, email and opening hours.`,
  };
}

export default async function ContactPage() {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  const { contact, openingHours } = settings;
  const safeMapUrl =
    contact.mapEmbedUrl && /^https?:\/\//i.test(contact.mapEmbedUrl.trim())
      ? contact.mapEmbedUrl.trim()
      : "";
  const hasDetails =
    contact.address ||
    contact.phone ||
    contact.email ||
    openingHours.length > 0;

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Contact"
        title="Get In Touch"
        description="Have a question about memberships, programs or visiting the gym? Send us a message and we'll get back to you."
      />

      <section className="bg-ink py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              {hasDetails && (
                <Reveal>
                  <h2 className="display-title text-4xl text-white">
                    Contact Information
                  </h2>
                  <ul className="mt-8 flex flex-col gap-6">
                    {contact.address && (
                      <li className="flex gap-4 border-t border-white/10 pt-5">
                        <MapPin
                          size={19}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
                            Address
                          </div>
                          <div className="mt-1.5 text-sm leading-relaxed text-white/85">
                            {contact.address}
                          </div>
                        </div>
                      </li>
                    )}
                    {contact.phone && (
                      <li className="flex gap-4 border-t border-white/10 pt-5">
                        <Phone
                          size={19}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
                            Phone
                          </div>
                          <a
                            href={`tel:${contact.phone}`}
                            className="mt-1.5 block text-sm text-white/85 transition-colors hover:text-accent"
                          >
                            {contact.phone}
                          </a>
                        </div>
                      </li>
                    )}
                    {contact.email && (
                      <li className="flex gap-4 border-t border-white/10 pt-5">
                        <Mail
                          size={19}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
                            Email
                          </div>
                          <a
                            href={`mailto:${contact.email}`}
                            className="mt-1.5 block break-all text-sm text-white/85 transition-colors hover:text-accent"
                          >
                            {contact.email}
                          </a>
                        </div>
                      </li>
                    )}
                    {openingHours.length > 0 && (
                      <li className="flex gap-4 border-t border-white/10 pt-5">
                        <Clock
                          size={19}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div className="flex-1">
                          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
                            Opening Hours
                          </div>
                          <dl className="mt-2 flex flex-col gap-2">
                            {openingHours.map((entry, index) => (
                              <div
                                key={index}
                                className="flex items-baseline justify-between gap-4 text-sm"
                              >
                                <dt className="text-white/85">{entry.days}</dt>
                                <dd className="text-muted">{entry.hours}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      </li>
                    )}
                  </ul>

                  <SocialLinks links={settings.socialLinks} className="mt-8" />
                </Reveal>
              )}

              {safeMapUrl && (
                <Reveal delay={0.1}>
                  <div className="mt-10 overflow-hidden border border-white/10">
                    <iframe
                      src={safeMapUrl}
                      title="Gym location map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                      className="h-64 w-full grayscale"
                    />
                  </div>
                </Reveal>
              )}
            </div>

            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="form-panel p-6 sm:p-9">
                <span className="eyebrow mb-4">Send A Message</span>
                <h2 className="display-title text-4xl text-white sm:text-5xl">
                  How Can We Help?
                </h2>
                <p className="mt-4 mb-8 text-sm leading-relaxed text-muted">
                  Fill in the form and our team will get back to you as soon as
                  possible.
                </p>
                <ContactForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
