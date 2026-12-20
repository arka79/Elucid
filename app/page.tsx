import ElucidApp from "@/components/ElucidApp";
import { ClientConfirm, type ClientData } from "@/components/views/ClientConfirm";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  if (sp.view === "client") {
    let data: ClientData | null = null;
    const d = typeof sp.d === "string" ? sp.d : undefined;
    if (d) {
      try {
        data = JSON.parse(Buffer.from(d, "base64").toString("utf8"));
      } catch {
        data = null;
      }
    }
    // No ?d: pass null; ClientConfirm falls back to localStorage itself.
    return <ClientConfirm data={data} />;
  }
  return <ElucidApp />;
}
