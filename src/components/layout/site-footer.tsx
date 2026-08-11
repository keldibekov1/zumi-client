import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";

import logoImage from "@/assets/logo.png";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t bg-linear-to-b from-background to-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <Card className="rounded-3xl border bg-background/80 p-8 shadow-sm backdrop-blur">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr]">
            {/* Logo */}
            <div className="space-y-5">
              <Link to="/" className="flex items-center gap-3">
                <img
                  src={logoImage}
                  alt={t("common.brand")}
                  className="h-12 w-12 rounded-2xl"
                  width={48}
                  height={48}
                />

                <div>
                  <h3 className="text-xl font-black">{t("common.brand")}</h3>
                  <Badge variant="secondary" className="mt-1 rounded-full">
                    {t("landing.footer.platformBadge")}
                  </Badge>
                </div>
              </Link>

              <p className="max-w-sm leading-7 text-muted-foreground">
                {t("landing.footer.footerTagline")}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild className="rounded-full">
                  <Link to="/register">
                    {t("nav.startFree")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                {/* Sahifa oxirida ham qulay — yuqoriga qaytish shart emas */}
                <div className="flex items-center gap-1 rounded-full border p-1">
                  <LanguageSwitcher showLabel />
                  <ThemeToggle />
                </div>
              </div>
            </div>

            {/* Mahsulot */}
            <div>
              <h4 className="mb-4 font-bold">{t("landing.footer.product")}</h4>

              <div className="space-y-3 text-sm">
                <a
                  href="#qanday"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("nav.howItWorks")}
                </a>

                <a
                  href="#modullar"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("nav.modules")}
                </a>

                <a
                  href="#ota-ona"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("nav.forParents")}
                </a>

                <a
                  href="#savollar"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("nav.faq")}
                </a>
              </div>
            </div>

            {/* Hisob */}
            <div>
              <h4 className="mb-4 font-bold">{t("landing.footer.account")}</h4>

              <div className="space-y-3 text-sm">
                <Link
                  to="/login"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("nav.signIn")}
                </Link>

                <Link
                  to="/register"
                  className="block text-muted-foreground transition hover:text-primary"
                >
                  {t("landing.footer.signUp")}
                </Link>

                <p className="pt-3 text-sm leading-6 text-muted-foreground">
                  {t("landing.footer.blurb")}
                </p>
              </div>
            </div>
          </div>

          <Separator className="my-8" />

          <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
            <p>
              © {new Date().getFullYear()} <b>{t("common.brand")}</b>.{" "}
              {t("landing.footer.rights")}
            </p>

            <div className="flex gap-6">
              <a href="#" className="transition hover:text-primary">
                {t("landing.footer.privacy")}
              </a>

              <a href="#" className="transition hover:text-primary">
                {t("landing.footer.terms")}
              </a>
            </div>
          </div>
        </Card>
      </div>
    </footer>
  );
}
