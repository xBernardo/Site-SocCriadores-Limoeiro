import { createFileRoute } from "@tanstack/react-router";
import { Pill, Trophy, FileText, ArrowRight } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { DocumentsList } from "@/components/site/DocumentsList";
import heroImg from "@/assets/hero-cattle.jpg";
import farmImg from "@/assets/about-farm.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sociedade dos Criadores de Limoeiro — Tradição na Pecuária" },
      {
        name: "description",
        content:
          "Entidade dedicada ao fortalecimento da pecuária e ao desenvolvimento do setor agropecuário em Limoeiro/PE. Documentos oficiais, exposições e produtos veterinários.",
      },
      { property: "og:title", content: "Sociedade dos Criadores de Limoeiro" },
      {
        property: "og:description",
        content: "Tradição, qualidade e desenvolvimento para o agropecuário da nossa região.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="Bovinos em pasto ao entardecer"
            width={1600}
            height={900}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-8 px-6 py-20 md:py-28 lg:py-36">
          <div className="max-w-xl">
            <h1 className="font-display text-3xl font-extrabold uppercase leading-tight text-primary sm:text-4xl md:text-5xl">
              Tradição e compromisso com o futuro do agropecuário
            </h1>
            <p className="mt-4 max-w-md text-base text-foreground/80">
              A Sociedade dos Criadores de Limoeiro apoia o produtor, valoriza o criador e
              fortalece a nossa região.
            </p>
            <a
              href="#documentos"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-primary-foreground shadow-[var(--shadow-soft)] transition hover:bg-primary-dark"
            >
              <FileText className="h-4 w-4" /> Ver documentos oficiais
            </a>
          </div>
        </div>
      </section>

      {/* Sobre */}
      <section id="sobre" className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <img
            src={farmImg}
            alt="Sede da sociedade"
            width={1024}
            height={768}
            loading="lazy"
            className="rounded-xl object-cover shadow-[var(--shadow-card)]"
          />
          <div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-primary">
              Sobre Nós
            </h2>
            <p className="mt-4 text-foreground/80">
              A <strong>Sociedade dos Criadores de Limoeiro</strong> é uma entidade dedicada ao
              fortalecimento da pecuária e ao desenvolvimento do setor agropecuário da nossa
              região. Promovemos eventos, exposições, cursos e oferecemos suporte aos criadores e
              produtores rurais.
            </p>
            <a
              href="#documentos"
              className="mt-6 inline-flex items-center gap-2 rounded-md border border-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary transition hover:bg-primary hover:text-primary-foreground"
            >
              Saiba mais
            </a>
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="bg-cream/40 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-3">
          <ServiceCard
            id="produtos"
            icon={<Pill className="h-10 w-10" />}
            title="Produtos Veterinários"
            description="Trabalhamos com uma linha completa de medicamentos, vacinas, suplementos e produtos para o manejo animal."
            cta="Ver produtos"
            href="/produtos"
          />
          <ServiceCard
            id="exposicao"
            icon={<Trophy className="h-10 w-10" />}
            title="Exposição de Animais"
            description="Incentivamos e promovemos exposições agropecuárias que valorizam o criador e estimulam a genética de qualidade."
            cta="Ver exposições"
            href="/exposicoes"
          />
          <ServiceCard
            id="documentos-card"
            icon={<FileText className="h-10 w-10" />}
            title="Documentos Oficiais"
            description="Acesse editais, comunicados e documentos emitidos pela Sociedade e por órgãos do Governo do Estado."
            cta="Acessar documentos"
            href="#documentos"
          />
        </div>
      </section>

      {/* Documentos */}
      <section id="documentos" className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="mb-6 font-display text-2xl font-bold uppercase tracking-wide text-primary">
          Documentos Oficiais
        </h2>
        <DocumentsList limit={5} />
        <div className="mt-6">
          <a
            href="/documentos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Ver todos os documentos <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function ServiceCard({
  id,
  icon,
  title,
  description,
  cta,
  href,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  cta: string;
  href?: string;
}) {
  return (
    <article
      id={id}
      className="flex flex-col items-center rounded-xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]"
    >
      <div className="text-primary">{icon}</div>
      <h3 className="mt-4 font-display text-base font-bold uppercase tracking-wide text-foreground">
        {title}
      </h3>
      <p className="mt-3 text-sm text-muted-foreground">{description}</p>
      <a
        href={href ?? "#"}
        className="mt-6 inline-flex items-center gap-2 rounded-md border border-primary px-5 py-2 text-xs font-semibold uppercase tracking-wider text-primary transition hover:bg-primary hover:text-primary-foreground"
      >
        {cta}
      </a>
    </article>
  );
}
