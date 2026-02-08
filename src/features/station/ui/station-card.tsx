import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/shared/ui/card";
import { Typography } from "@/shared/ui/typography";

interface StationCardProps {
  id: string;
  title: string;
  description: string | null;
  memberCount: number;
}

export function StationCard({
  id,
  title,
  description,
  memberCount,
}: StationCardProps) {
  return (
    <Link href={`/stations/${id}`}>
      <Card className="transition-colors hover:bg-zinc-900/50">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
          <Typography variant="caption" className="text-zinc-500">
            멤버 {memberCount}명
          </Typography>
        </CardHeader>
      </Card>
    </Link>
  );
}
