"use client";

import { use } from "react"; // 👈 1. Import hook 'use'
import { EditVocabularySet } from "@/components/features/library/EditVocabularySet";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditVocabularySetPage({ params }: PageProps) {
  const { id } = use(params);

  return <EditVocabularySet setId={id} />;
}
