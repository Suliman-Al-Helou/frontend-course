"use client";

import { QueryState } from "@/components/shared/QueryState";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useStatCards } from "../queries/useStatCards";
import type { StatCardView } from "../types";

function StatCardItem({ stat }: { stat: StatCardView }) {
  const Icon = stat.icon;

  return (
    <Card className="overflow-hidden rounded-[22px] border border-border bg-card shadow-none transition-colors hover:border-foreground/20">
      <CardHeader className="flex-row items-center justify-between border-b-0 pb-1">
        <p className="text-xs font-semibold text-muted-foreground truncate">{stat.label}</p>
        <Icon className="size-4 text-muted-foreground shrink-0 ms-2" aria-hidden />
      </CardHeader>
      <CardContent className="pt-2 pb-6">
        <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-foreground">
          {stat.value}
        </p>
      </CardContent>
    </Card>
  );
}

function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-32 animate-pulse motion-reduce:animate-none rounded-2xl border border-border bg-muted"
        />
      ))}
    </div>
  );
}

export default function StatsCards() {
  const query = useStatCards();

  return (
    <QueryState query={query} skeleton={<StatsCardsSkeleton />}>
      {(stats) => (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCardItem key={stat.key} stat={stat} />
          ))}
        </div>
      )}
    </QueryState>
  );
}
