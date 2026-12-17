"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSeedingBoard } from "@/app/dashboard/operator/seeding/actions";

export function NewSeedingBoard() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const input = "w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-accent";
  return (
    <form
      className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await createSeedingBoard(title, brand);
          if (r.ok) router.push(`/dashboard/operator/seeding/${r.id}`);
          else setError(r.error);
        });
      }}
    >
      <input aria-label="보드 이름" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required placeholder="보드 이름 (예: 당당닭발 시딩)" className={input} />
      <input aria-label="광고주 이름" value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={120} placeholder="광고주 이름" className={input} />
      <button disabled={pending || !title.trim()} className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background disabled:opacity-50">보드 만들기</button>
      {error && <p role="alert" className="text-sm text-danger sm:col-span-3">{error}</p>}
    </form>
  );
}
