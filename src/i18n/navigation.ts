import { useLocale } from "next-intl";
import { createNavigation } from "next-intl/navigation";
import NextLink from "next/link";
import { createElement, type ComponentProps } from "react";
import { site } from "@/config/site";
import { isPublishedIn, type PageHref } from "./pages";
import { routing, type Locale } from "./routing";

const navigation = createNavigation(routing);

/** Navigation typée sur les routes du §9 bis (adresses traduites en anglais). */
export const { redirect, usePathname, useRouter, getPathname } = navigation;

/**
 * Lien interne. Depuis une page anglaise, une page non traduite s'ouvre en français
 * (`hrefLang="fr"`) au lieu d'un `/en/…` inexistant. L'adresse vient de `getPathname`, donc
 * sans préfixe `/fr` : le `Link` de next-intl l'ajouterait pour changer de langue, ce qui ferait
 * pointer le lien vers une redirection au lieu de l'URL canonique.
 */
export function Link(props: ComponentProps<typeof navigation.Link>) {
  const current = useLocale() as Locale;
  const target = (props.locale ?? current) as Locale;
  if (
    site.features.showEnglish &&
    target !== routing.defaultLocale &&
    !isPublishedIn(props.href as PageHref, target)
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { href, locale, ...rest } = props;
    return createElement(NextLink, {
      ...rest,
      href: getPathname({
        href: href as Parameters<typeof getPathname>[0]["href"],
        locale: routing.defaultLocale,
      }),
      hrefLang: routing.defaultLocale,
    });
  }
  return createElement(navigation.Link, props);
}
