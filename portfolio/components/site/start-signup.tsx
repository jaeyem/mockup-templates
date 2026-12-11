"use client";

import { SignupForm, startProjectPath } from "@/components/auth/signup-form";
import { useSearchParam } from "@/lib/use-search-param";

/**
 * Start a project, signed out: create an account here, confirm the email, and the project form opens in the
 * dashboard, with a template or package picked on the way (?template=, ?package=) already filled in.
 */
export function StartSignup({ googleEnabled }: { googleEnabled: boolean }) {
  const template = useSearchParam("template");
  const pkg = useSearchParam("package");
  const params = new URLSearchParams();
  if (template && /^[a-z0-9-]{1,80}$/.test(template)) params.set("template", template);
  if (pkg && /^\d{1,9}$/.test(pkg)) params.set("package", pkg);
  const query = params.toString();
  return (
    <SignupForm
      googleEnabled={googleEnabled}
      next={query ? `${startProjectPath}?${query}` : startProjectPath}
      headingLevel={2}
    />
  );
}
