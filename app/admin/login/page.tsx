import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <section className="container-x flex min-h-[70vh] items-center justify-center py-20">
      <div className="w-full max-w-sm">
        <p className="eyebrow mb-3">Admin</p>
        <h1 className="mb-10 text-h2">Welcome back.</h1>
        <LoginForm />
      </div>
    </section>
  );
}
