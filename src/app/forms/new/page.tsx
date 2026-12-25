import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-dal";
import { AppShell } from "@/components/app-shell/app-shell";
import { CreateFormWizard } from "@/features/forms/components/create-form-wizard";

export const metadata = {
  title: "Create Form — Formly",
  description: "Choose a theme, name your form, and start building.",
};

interface NewFormPageProps {
  searchParams: Promise<{ step?: string }>;
}

export default async function NewFormPage({ searchParams }: NewFormPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const rawStep = resolvedParams.step;
  const initialStep =
    rawStep === "details" || rawStep === "review" ? rawStep : "theme";

  return (
    <AppShell user={user} variant="minimal">
      <CreateFormWizard initialStep={initialStep} />
    </AppShell>
  );
}
