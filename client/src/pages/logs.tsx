import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SystemLog } from "@shared/schema";

export default function Logs() {
  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const { data: logs, isLoading, refetch } = useQuery({
    queryKey: ["/api/logs", { level, limit: 100 }],
    queryFn: async () => {
      const params = new URLSearchParams({
        limit: "100",
        ...(level && { level }),
      });
      const response = await fetch(`/api/logs?${params}`);
      return response.json();
    },
  });

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/logs");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      toast({ title: "Logs cleared successfully" });
    },
    onError: () => {
      toast({ title: "Failed to clear logs", variant: "destructive" });
    },
  });

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear all logs? This action cannot be undone.")) {
      clearLogsMutation.mutate();
    }
  };

  const handleDownloadLogs = () => {
    const logsText = (logs as SystemLog[])?.map(log => 
      `[${new Date(log.createdAt!).toISOString()}] ${log.level.toUpperCase()} - ${log.source}: ${log.message}`
    ).join('\n') || '';
    
    const blob = new Blob([logsText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-logs-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRefresh = () => {
    refetch();
  };

  const filteredLogs = (logs as SystemLog[])?.filter(log => 
    !search || log.message.toLowerCase().includes(search.toLowerCase()) ||
    log.source.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const getLogLevelStyle = (logLevel: string): string => {
    switch (logLevel.toLowerCase()) {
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
  };

  const getLogLevelCount = (logLevel: string): number => {
    return (logs as SystemLog[])?.filter(log => log.level.toLowerCase() === logLevel.toLowerCase()).length || 0;
  };

  return (
    <div className="space-y-6">
      {/* Log Level Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Error Logs</p>
                <p className="text-2xl font-bold text-destructive">{getLogLevelCount("error")}</p>
              </div>
              <div className="w-8 h-8 bg-destructive/10 rounded-full flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-destructive text-sm"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Warning Logs</p>
                <p className="text-2xl font-bold text-accent">{getLogLevelCount("warn")}</p>
              </div>
              <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                <i className="fas fa-exclamation-circle text-accent text-sm"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Info Logs</p>
                <p className="text-2xl font-bold text-primary">{getLogLevelCount("info")}</p>
              </div>
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <i className="fas fa-info-circle text-primary text-sm"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Logs</p>
                <p className="text-2xl font-bold text-foreground">{(logs as SystemLog[])?.length || 0}</p>
              </div>
              <div className="w-8 h-8 bg-muted/10 rounded-full flex items-center justify-center">
                <i className="fas fa-list-alt text-muted-foreground text-sm"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>System Logs</CardTitle>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={handleRefresh} 
                data-testid="button-refresh-logs"
              >
                <i className="fas fa-sync-alt mr-1"></i>
                Refresh
              </Button>
              <Button 
                variant="outline" 
                onClick={handleDownloadLogs}
                data-testid="button-download-logs"
              >
                <i className="fas fa-download mr-1"></i>
                Download
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleClearLogs}
                disabled={clearLogsMutation.isPending}
                data-testid="button-clear-logs"
              >
                <i className="fas fa-trash mr-1"></i>
                {clearLogsMutation.isPending ? "Clearing..." : "Clear Logs"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex space-x-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search logs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search-logs"
              />
            </div>
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger className="w-32" data-testid="select-log-level">
                <SelectValue placeholder="All Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Levels</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="warn">Warning</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Logs Display */}
          <div className="bg-background rounded-lg border border-border p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">Loading logs...</div>
            ) : filteredLogs.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                No logs found
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className="flex items-start space-x-3 p-3 hover:bg-muted/50 rounded text-sm border-b border-border last:border-b-0"
                    data-testid={`log-entry-${log.id}`}
                  >
                    <span className={`text-xs px-2 py-1 rounded font-mono ${getLogLevelStyle(log.level)}`}>
                      {log.level.toUpperCase()}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-mono break-words">{log.message}</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.createdAt!).toLocaleString()}
                        </p>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {log.source}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
