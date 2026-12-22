import { publicMetadata } from "@/lib/public-metadata";
import LegalPage from "@/components/legal/LegalPage";
import { legalDocuments } from "@/lib/legal-documents";

export const metadata = publicMetadata("/legal/cookies", "Cookie и настройки аналитики | CRS VPN", "Какие данные сохраняет CRS VPN для входа и оплаты и как изменить выбор аналитики.");
export default function CookiesPage() {
  return <LegalPage document={legalDocuments.cookies} />;
}
