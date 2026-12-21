import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Créer un compte" };
export default function Page() {
  return <div className="container-x py-10"><Suspense><AuthForm mode="signup" /></Suspense></div>;
}
