import CTAButton from "@/components/common/CTAButton";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden bg-ink pt-24 pb-16">
      <div
        className="bg-grid pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <span className="eyebrow mb-6">Error 404</span>
        <h1 className="display-title text-[clamp(4rem,14vw,11rem)] text-white">
          Page Not Found
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          The page you are looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to training.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <CTAButton href="/">Back To Home</CTAButton>
          <CTAButton href="/programs" variant="outline">
            Explore Programs
          </CTAButton>
        </div>
      </div>
    </section>
  );
}
