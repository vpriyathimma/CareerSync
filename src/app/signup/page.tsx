import { redirect } from "next/navigation";
import { SignupForm } from "@/components/signup-form";
import { getCurrentUser } from "@/lib/auth";

export default async function SignupPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative min-h-screen">
      <div className="site-container flex min-h-screen items-center justify-center">
        <div className="w-full max-w-xl">
          <SignupForm />
        </div>
      </div>
    </main>
  );
}
