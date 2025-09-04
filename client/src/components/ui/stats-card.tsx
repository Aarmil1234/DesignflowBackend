import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  change: string;
  icon: string;
  iconBgColor?: string;
}

export default function StatsCard({ title, value, change, icon, iconBgColor = "bg-primary/10" }: StatsCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-sm text-accent">{change}</p>
          </div>
          <div className={`w-12 h-12 ${iconBgColor} rounded-lg flex items-center justify-center`}>
            <i className={`${icon} text-primary`}></i>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
