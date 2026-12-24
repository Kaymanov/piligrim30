"use client";

import { useContacts } from "@/components/providers/HomepageProvider";

export function CallLawyer() {
  const { tel } = useContacts();
  return <a className="btn outline" href={tel}>Позвонить юристу</a>;
}
