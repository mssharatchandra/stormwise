import { StormwiseApp } from "@/components/StormwiseApp";
import { I18nProvider } from "@/lib/i18n";

export default function HomePage() {
  return (
    <I18nProvider>
      <StormwiseApp />
    </I18nProvider>
  );
}
