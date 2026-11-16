import { redirectHomeSection, type PageSearch } from "@/lib/anchor-redirect";

export default async function Page({ searchParams }: { searchParams: Promise<PageSearch> }) {
  redirectHomeSection("contact", await searchParams);
}
