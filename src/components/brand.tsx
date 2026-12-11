"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { site } from "@/lib/site";
import { type Brand, useBrand, useHomeBrand } from "@/lib/use-brand";

/** Uses the owner's logo as the tab icon and their name in the tab title while shown. */
function useTabBranding(brand: Brand | undefined, title?: string) {
  const name = brand?.name;
  const logo = brand?.logo;
  useEffect(() => {
    if (!name) return;
    const oldTitle = document.title;
    document.title = title ? `${title} · ${name}` : name;
    const icons = logo ? [...document.querySelectorAll<HTMLLinkElement>("link[rel~='icon']")] : [];
    const oldIcons = icons.map((l) => [l.href, l.type] as const);
    icons.forEach((l) => { l.href = logo!; l.removeAttribute("type"); });
    return () => {
      document.title = oldTitle;
      icons.forEach((l, i) => { l.href = oldIcons[i][0]; if (oldIcons[i][1]) l.type = oldIcons[i][1]; });
    };
  }, [name, logo, title]);
}

function Logo({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small data URL from Firestore
  return <img src={src} alt="" className={`shrink-0 rounded-full bg-paper object-cover ${className}`} />;
}

/** Owner's logo and name above a schedule page's title. Nothing outside a schedule. */
export function Brand({ title, className = "mb-1 text-xs" }: { title: string; className?: string }) {
  const { id } = useParams<{ id?: string }>();
  const brand = useBrand(id);
  useTabBranding(brand, title);
  if (!brand) return null;
  return (
    <p className={`flex min-w-0 items-center gap-2 font-semibold text-paper/80 ${className}`}>
      {brand.logo && <Logo src={brand.logo} className="size-7" />}
      <span className="truncate">{brand.name}</span>
    </p>
  );
}

/** The landing page's site name: the owner's branding when signed in. */
export function HomeBrand() {
  const brand = useHomeBrand();
  useTabBranding(brand);
  return (
    <Link href="/" className="flex min-w-0 items-center gap-3 font-serif text-xl font-semibold">
      {brand?.logo && <Logo src={brand.logo} className="size-9" />}
      <span className="truncate">{brand?.name ?? site.name}</span>
    </Link>
  );
}
