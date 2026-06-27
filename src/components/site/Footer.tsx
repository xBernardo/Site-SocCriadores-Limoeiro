import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer id="contato" className="bg-primary-dark text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest">Contato</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" /> (81) 99768-2617
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> sclimoeiro@hotmail.com
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Rua da Matriz, 24<br />
                Centro – Limoeiro/PE<br />
                CEP: 55702-003
              </span>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest">Siga-nos</h3>
          <div className="flex gap-3">
            <a
              href="#"
              aria-label="Facebook"
              className="grid h-10 w-10 place-items-center rounded-full bg-primary-foreground/10 transition hover:bg-primary-foreground/20"
            >
              <Facebook className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com/sclimoeiro?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
              aria-label="Instagram"
              className="grid h-10 w-10 place-items-center rounded-full bg-primary-foreground/10 transition hover:bg-primary-foreground/20"
            >
              <Instagram className="h-5 w-5" />
            </a>
          </div>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest">Localização</h3>
          <div className="overflow-hidden rounded-lg">
            <iframe
              title="Mapa Limoeiro PE"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-35.47%2C-7.89%2C-35.42%2C-7.86&layer=mapnik"
              className="h-40 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/70">
        © {new Date().getFullYear()} Sociedade dos Criadores de Limoeiro. Todos os direitos reservados.
      </div>
    </footer>
  );
}
