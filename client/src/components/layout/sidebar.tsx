import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();
  
  const { data: stats } = useQuery({
    queryKey: ["/api/analytics/stats"],
  });

  const navItems = [
    { path: "/", label: "Dashboard", icon: "fas fa-chart-pie" },
    { path: "/users", label: "User Management", icon: "fas fa-users", badge: stats?.totalUsers },
    { path: "/products", label: "Products", icon: "fas fa-box", badge: "1,234" },
    { path: "/orders", label: "Orders", icon: "fas fa-shopping-cart", badge: stats?.activeOrders },
    { path: "/analytics", label: "Analytics", icon: "fas fa-chart-bar" },
  ];

  const systemItems = [
    { path: "/api", label: "API Endpoints", icon: "fas fa-code" },
    { path: "/logs", label: "Logs", icon: "fas fa-list-alt" },
    { path: "/settings", label: "Settings", icon: "fas fa-cog" },
  ];

  return (
    <div className="w-64 bg-card shadow-lg border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-palette text-primary-foreground text-sm"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">DesignFlow</h1>
            <p className="text-xs text-muted-foreground">Emporium Admin</p>
          </div>
        </div>
        
        {/* API Status Indicator */}
        <div className="mt-4 p-3 bg-accent/10 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">API Status</span>
            <div className="api-indicator">
              <span className="status-badge status-active">Live</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            99.9% uptime
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <div className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                location === item.path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} w-5`}></i>
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">System</p>
          {systemItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                location === item.path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">AD</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs text-muted-foreground">Super Admin</p>
          </div>
          <button className="text-muted-foreground hover:text-foreground" data-testid="button-logout">
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
