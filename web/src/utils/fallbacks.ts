const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const FALLBACK_IMAGES = {
  hero: unsplash("1534438327276-14e5300c3a48", 1920),
  about: unsplash("1571902943202-507ec2618e8f", 1200),
  aboutSecondary: unsplash("1581009146145-b5ef050c2e1e", 900),
  program: unsplash("1517836357463-d25dfeac3438", 1200),
  trainer: unsplash("1567013127542-490d757e51fc", 900),
  gallery: unsplash("1540497077202-7c8a3999166f", 1600),
  cta: unsplash("1540497077202-7c8a3999166f", 1920),
  og: unsplash("1534438327276-14e5300c3a48", 1200),
} as const;
