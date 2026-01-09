"use client";

import { useParams } from "next/navigation";
import { GamePage } from "@/components/features/kids-zone/GamePage";

export default function Page() {
  const params = useParams();
  const lessonId = params.id as string;

  return <GamePage lessonId={lessonId} />;
}
