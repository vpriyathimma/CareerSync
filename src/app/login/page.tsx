import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative min-h-screen">
      <div className="site-container flex min-h-screen items-center justify-center">
        <div className="w-full max-w-xl">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}