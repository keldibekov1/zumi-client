import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useSession } from "@/lib/session-context";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { cn } from "@/lib/utils";
import logoImage from "@/assets/logo.png";

const LINKS = [
  { href: "#qanday", key: "nav.howItWorks" },
  { href: "#modullar", key: "nav.modules" },
  { href: "#ota-ona", key: "nav.forParents" },
  { href: "#savollar", key: "nav.faq" },
] as const;

export function SiteHeader() {
  const { t } = useTranslation();
  const { isAuthed, children } = useSession();

  // Sessiya tirik boʻlsa formaga emas, toʻgʻridan-toʻgʻri ilovaga
  const appPath = children.length > 0 ? "/kid" : "/setup";
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logoImage}
            alt={t("common.brand")}
            className="h-10 w-10 rounded-2xl object-cover"
            width={40}
            height={40}
          />
          <span className="text-xl font-extrabold tracking-tight">
            {t("common.brand")}
          </span>
        </Link>

        {/* Desktop navigatsiya */}
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />

          <Separator
            orientation="vertical"
            className="mx-1 hidden h-6! sm:block"
          />

          {isAuthed ? (
            <Button asChild size="sm" className="rounded-full font-bold">
              <Link to={appPath}>{t("nav.openApp")}</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden font-bold sm:inline-flex"
              >
                <Link to="/login">{t("nav.signIn")}</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full font-bold">
                <Link to="/register">{t("nav.startFree")}</Link>
              </Button>
            </>
          )}

          {/* Mobil menyu tugmasi */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* Mobil menyu */}
      <div
        className={cn(
          "overflow-hidden border-t border-border/70 bg-background lg:hidden",
          open ? "max-h-80" : "max-h-0 border-t-0",
          "transition-all duration-300",
        )}
      >
        <nav className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-base font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(link.key)}
            </a>
          ))}
          {!isAuthed && (
            <Button
              asChild
              variant="outline"
              className="mt-2 rounded-xl font-bold sm:hidden"
            >
              <Link to="/login">{t("nav.signIn")}</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
