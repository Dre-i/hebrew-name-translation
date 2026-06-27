import { BrowseApp } from "@/components/BrowseApp";
import { getAllNames, getTraditions } from "@/lib/data/names";

export default async function HomePage() {
  const [names, traditions] = await Promise.all([
    getAllNames(),
    getTraditions(),
  ]);

  return <BrowseApp names={names} traditions={traditions} />;
}
