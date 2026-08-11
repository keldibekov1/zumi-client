import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Brain, Rocket, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import logoImage from "@/assets/logo.png";

const FEATURE_ICONS: LucideIcon[] = [Brain, Rocket, Sparkles];

/**
 * Kirish va roʻyxatdan oʻtish uchun umumiy qobiq.
 *
 * Skroll muammosining yechimi shu yerda: katta ekranda tashqi konteyner
 * aynan `h-dvh` va `overflow-hidden`, chap panel esa qimirlamaydi.
 * Faqat oʻng ustun ichidan skroll boʻladi — shuning uchun past ekranli
 * noutbukda ham forma kesilib qolmaydi, sahifa esa sakramaydi.
 *
 * Mobil ekranda grid oʻchadi va sahifa odatdagidek skroll boʻladi.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const features = t("auth.features", { returnObjects: true }) as {
    title: string;
    body: string;
  }[];

  const TABS = [
    { to: "/login", label: t("auth.tabLogin") },
    { to: "/register", label: t("auth.tabRegister") },
  ];

  return (
    <div className="bg-background lg:grid lg:h-dvh lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:overflow-hidden">
      {/* ---------- Brend paneli: faqat desktop, hech qachon skroll boʻlmaydi ---------- */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-start to-brand-end p-10 text-brand-foreground lg:flex lg:h-dvh lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-secondary/25 blur-3xl"
        />

        <Link
          to="/"
          className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur transition-colors hover:bg-white/20"
        >
          <ArrowLeft className="size-4" />
          {t("auth.backHome")}
        </Link>

        <div className="relative">
          <img
            src={logoImage}
            alt={t("common.brand")}
            width={88}
            height={88}
            className="size-22 drop-shadow-xl"
          />

          <h1 className="mt-7 text-4xl leading-[1.1] font-black xl:text-5xl">
            {t("auth.heroLine1")}
            <br />
            {t("auth.heroLine2")}
            <br />
            {t("auth.heroLine3")}
          </h1>

          <p className="mt-5 max-w-md leading-relaxed text-white/80">
            {t("auth.heroBody")}
          </p>
        </div>

        <div className="relative space-y-3">
          {features.map((feature, i) => {
            const Icon = FEATURE_ICONS[i] ?? Sparkles;
            return (
              <div
                key={feature.title}
                className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-3.5 backdrop-blur"
              >
                <Icon className="mt-0.5 size-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold">{feature.title}</p>
                  <p className="text-xs leading-relaxed text-white/70">
                    {feature.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ---------- Forma ustuni: kerak boʻlsa faqat shu yer skroll boʻladi ---------- */}
      <main className="flex min-h-dvh flex-col lg:h-dvh lg:min-h-0 lg:overflow-y-auto">
        <header className="flex items-center justify-between gap-3 p-4 sm:p-6">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="font-bold lg:invisible"
          >
            <Link to="/">
              <ArrowLeft />
              {t("auth.backHome")}
            </Link>
          </Button>

          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6">
          <div className="w-full max-w-md space-y-6">
            {/* Mobil logotip — chap panel koʻrinmaganda brend shu yerda */}
            <div className="text-center lg:hidden">
              <img
                src={logoImage}
                alt={t("common.brand")}
                width={72}
                height={72}
                className="mx-auto size-18"
              />
              <p className="mt-2 text-xl font-black">{t("common.brand")}</p>
            </div>

            {/* Kirish / Roʻyxatdan oʻtish — bitta bosishda almashadi */}
            <div
              role="tablist"
              className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1"
            >
              {TABS.map((tab) => {
                const active = pathname === tab.to;
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      "rounded-xl py-2.5 text-center text-sm font-extrabold transition-colors",
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>

            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
