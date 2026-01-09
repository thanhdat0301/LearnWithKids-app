"use client";

import { useParams } from "next/navigation";
import { ManageWords } from "@/components/features/library/ManageWords";

export default function Page() {
  const params = useParams();
  const setId = params.id as string;

  return <ManageWords setId={setId} />;
}
