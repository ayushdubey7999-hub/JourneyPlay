import { listOfferings } from "@/lib/store";
import { TravelExplorer } from "@/components/travel-explorer";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function readValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value ?? "";
}

export default async function TravelPage({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = readValue(params?.q);
  const mode = readValue(params?.mode) as "train" | "bus" | "hotel" | "";
  const offerings = await listOfferings({ query, mode: mode || undefined });

  return (
    <TravelExplorer
      initialQuery={query}
      initialMode={mode}
      offerings={offerings}
    />
  );
}
