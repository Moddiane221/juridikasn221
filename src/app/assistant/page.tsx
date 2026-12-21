import Assistant from "@/components/Assistant";

export const metadata = { title: "123JURISTE ASSISTANT" };

export default function AssistantPage({ searchParams }: { searchParams: { q?: string } }) {
  return (
    <div className="container-x max-w-3xl py-10">
      <Assistant initial={(searchParams.q ?? "").slice(0, 500)} />
    </div>
  );
}
