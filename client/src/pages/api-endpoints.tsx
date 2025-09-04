import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/ui/status-badge";
import type { ApiEndpoint } from "@shared/schema";

export default function ApiEndpoints() {
  const { data: endpoints, isLoading, refetch } = useQuery({
    queryKey: ["/api/endpoints"],
  });

  const handleRefresh = () => {
    refetch();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API Endpoints Status</CardTitle>
            <Button onClick={handleRefresh} data-testid="button-refresh-endpoints">
              <i className="fas fa-sync-alt mr-1"></i>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">Loading endpoints...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(endpoints as ApiEndpoint[])?.map((endpoint) => (
                <div key={endpoint.id} className="p-4 bg-background rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm text-foreground">{endpoint.path}</span>
                    <StatusBadge status={endpoint.status as any}>
                      {endpoint.status}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-muted-foreground">{endpoint.method}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {endpoint.status === "active" 
                      ? `Response time: ${endpoint.responseTime}ms`
                      : endpoint.status === "maintenance"
                      ? "Expected: 2h 15m"
                      : "Last error: 2m ago"
                    }
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last checked: {new Date(endpoint.lastChecked!).toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
