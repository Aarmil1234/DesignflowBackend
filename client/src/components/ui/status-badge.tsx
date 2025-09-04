import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "active" | "inactive" | "error" | "maintenance";
  children: React.ReactNode;
}

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "status-badge",
        status === "active" && "status-active",
        status === "inactive" && "status-inactive", 
        status === "error" && "status-error",
        status === "maintenance" && "status-maintenance"
      )}
    >
      {children}
    </span>
  );
}
