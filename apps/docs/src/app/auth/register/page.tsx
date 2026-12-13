import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/features/auth/register-form";
import { OAuthButtons } from "@/components/features/auth/oauth-buttons";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free uLovepdf account.",
};

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Google sign-in, shown only when the server supports it */}
      <OAuthButtons />

      {/* Email form */}
      <RegisterForm />
    </div>
  );
}
