import type { Metadata } from "next";
import { Reveal } from "@/components/animations/Reveal";
import { CountUp } from "@/components/animations/CountUp";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "APEX Motors is a next-generation electric performance brand. Learn about our mission, milestones and design philosophy.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-eyebrow">About APEX</p>
          <h1 className="text-display mt-4 max-w-3xl text-4xl font-semibold text-steel-100 sm:text-6xl">
            We build the cars we couldn&apos;t buy.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-steel-300">
            APEX Motors started with a simple frustration: electric cars were
            either fast or beautiful or attainable — never all three. We
            assembled engineers from aerospace, motorsport and consumer
            software to fix that.
          </p>
        </Reveal>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {[
            { value: 2019, label: "Founded", plain: true },
            { value: 1400, label: "Engineers", suffix: "+" },
            { value: 3, label: "Models in production" },
            { value: 12000, label: "Fast chargers on network", suffix: "+" },
          ].map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08}>
              <div className="border-l border-carbon-700 pl-5">
                <p className="text-display text-4xl font-semibold text-steel-100 sm:text-5xl">
                  {stat.plain ? stat.value : <CountUp value={stat.value} suffix={stat.suffix ?? ""} />}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.25em] text-steel-400">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <section aria-labelledby="principles-heading" className="mt-24">
          <Reveal>
            <h2 id="principles-heading" className="text-display text-3xl font-semibold text-steel-100">
              Three principles
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", title: "Honest range", body: "We quote the range you'll actually get on a highway in traffic, in weather. If a number looks conservative, it's because it's real." },
              { n: "02", title: "Weight is the enemy", body: "Every part is designed twice: once to work, once to weigh less. The R1's carbon-hybrid shell saves 141 kg over aluminium." },
              { n: "03", title: "Software with taste", body: "Technology should disappear into the drive. No gimmicks, no subscriptions for hardware you already own." },
            ].map((card, i) => (
              <Reveal key={card.n} delay={i * 0.1}>
                <div className="h-full rounded-2xl border border-carbon-700 bg-carbon-900 p-7">
                  <p className="text-display text-sm text-accent-400">{card.n}</p>
                  <p className="text-display mt-3 text-xl font-semibold text-steel-100">{card.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel-400">{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="mt-24 text-center">
          <Reveal>
            <h2 className="text-display text-3xl font-semibold text-steel-100 sm:text-4xl">
              The best way to understand APEX is to drive one.
            </h2>
            <div className="mt-8 flex justify-center gap-3">
              <Button href="/test-drive" size="lg">Book a test drive</Button>
              <Button href="/models" variant="secondary" size="lg">See the models</Button>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
