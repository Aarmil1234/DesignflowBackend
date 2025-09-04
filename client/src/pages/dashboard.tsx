import { useQuery } from "@tanstack/react-query";
import StatsCard from "@/components/ui/stats-card";
import StatusBadge from "@/components/ui/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Activity, ApiEndpoint, SystemLog, SystemHealth } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/analytics/stats"],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/activities"],
  });

  const { data: endpoints, isLoading: endpointsLoading } = useQuery({
    queryKey: ["/api/endpoints"],
  });

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ["/api/logs"],
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ["/api/system/health"],
  });

  if (statsLoading) {
    return <div className="flex items-center justify-center h-64">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          change="+12% from last month"
          icon="fas fa-users"
        />
        <StatsCard
          title="Active Orders"
          value={stats?.activeOrders || 0}
          change="+8% from last week"
          icon="fas fa-shopping-cart"
          iconBgColor="bg-accent/10"
        />
        <StatsCard
          title="Revenue"
          value={`$${stats?.totalRevenue?.toLocaleString() || '0'}`}
          change="+15% from last month"
          icon="fas fa-dollar-sign"
          iconBgColor="bg-accent/10"
        />
        <StatsCard
          title="Growth Rate"
          value={`${stats?.growthRate || 0}%`}
          change="+2% from last quarter"
          icon="fas fa-chart-line"
        />
      </div>

      {/* API Endpoints Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API Endpoints Status</CardTitle>
            <Button variant="ghost" size="sm" data-testid="button-refresh-endpoints">
              <i className="fas fa-sync-alt mr-1"></i>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {endpointsLoading ? (
            <div>Loading endpoints...</div>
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
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity & User Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Button variant="ghost" size="sm">View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            {activitiesLoading ? (
              <div>Loading activities...</div>
            ) : (
              <div className="space-y-4">
                {(activities as Activity[])?.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-3 p-3 bg-background rounded-lg">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <i className={`fas ${getActivityIcon(activity.type)} text-primary text-xs`}></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt!).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Health & Logs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>System Health</CardTitle>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm" data-testid="button-clear-logs">
                  Clear Logs
                </Button>
                <Button variant="ghost" size="sm" data-testid="button-download-logs">
                  <i className="fas fa-download mr-1"></i>
                  Download
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <div>Loading health data...</div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">CPU Usage</p>
                        <p className="text-xl font-bold text-foreground">
                          {(systemHealth as SystemHealth)?.cpuUsage || '0'}%
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-microchip text-accent"></i>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Memory Usage</p>
                        <p className="text-xl font-bold text-foreground">
                          {(systemHealth as SystemHealth)?.memoryUsage || '0'}%
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-memory text-primary"></i>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Active Connections</p>
                        <p className="text-xl font-bold text-foreground">
                          {(systemHealth as SystemHealth)?.activeConnections || 0}
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-network-wired text-accent"></i>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error Logs */}
                <div className="bg-background rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-foreground">Recent Error Logs</h4>
                  </div>
                  
                  {logsLoading ? (
                    <div>Loading logs...</div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {(logs as SystemLog[])?.map((log) => (
                        <div key={log.id} className="flex items-start space-x-3 p-2 hover:bg-muted/50 rounded text-sm">
                          <span className={`text-xs px-2 py-1 rounded font-mono ${getLogLevelStyle(log.level)}`}>
                            {log.level.toUpperCase()}
                          </span>
                          <div className="flex-1">
                            <p className="text-foreground font-mono">{log.message}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(log.createdAt!).toLocaleString()}
                            </p>
                          </div>
                          <span className="text-xs text-muted-foreground">{log.source}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getActivityIcon(type: string): string {
  switch (type) {
    case "user_created":
      return "fa-user-plus";
    case "order_created":
      return "fa-shopping-cart";
    default:
      return "fa-info-circle";
  }
}

function getLogLevelStyle(level: string): string {
  switch (level.toLowerCase()) {
    case "error":
      return "bg-destructive text-destructive-foreground";
    case "warn":
    case "warning":
      return "bg-accent text-accent-foreground";
    case "info":
      return "bg-primary text-primary-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}
