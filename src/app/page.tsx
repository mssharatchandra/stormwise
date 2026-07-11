import { AuthProvider } from "@/components/AuthProvider";
import { StormwiseApp } from "@/components/StormwiseApp";
import { getCurrentUser } from "@/lib/auth/session";
import { I18nProvider } from "@/lib/i18n";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <I18nProvider>
      <AuthProvider initialUser={user}>
        <StormwiseApp />
      </AuthProvider>
    </I18nProvider>
  );
}
