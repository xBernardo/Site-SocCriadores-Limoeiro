import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { DocumentsList } from "@/components/site/DocumentsList";

export const Route = createFileRoute("/documentos")({
  head: () => ({
    meta: [
      { title: "Documentos Oficiais — Sociedade dos Criadores de Limoeiro" },
      {
        name: "description",
        content:
          "Editais, portarias e comunicados oficiais da Sociedade dos Criadores de Limoeiro e do Governo do Estado.",
      },
    ],
  }),
  component: DocsPage,
});

function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="mb-2 font-display text-3xl font-bold uppercase tracking-wide text-primary">
          Documentos Oficiais
        </h1>
        <p className="mb-8 max-w-2xl text-muted-foreground">
          Acesse editais, portarias, licenças e comunicados emitidos pela Sociedade e por órgãos
          do Governo do Estado.
        </p>
        <DocumentsList />
      </main>
      <Footer />
    </div>
  );
}
