import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Mot de passe oublié" };
export default function Page() {
  return <div className="container-x py-10"><Suspense><AuthForm mode="forgot" /></Suspense></div>;
}
