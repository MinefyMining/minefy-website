import { setRequestLocale } from "next-intl/server";
import { At10aDocPage, at10aMetadata } from "@/components/at10a-doc-page";

type Props = { params: Promise<{ locale: string }> };

export const metadata = at10aMetadata("seguranca");

export default async function At10aSegurancaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <At10aDocPage slug="seguranca" />;
}
