import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DataTable from "@/components/ui/data-table";
import StatusBadge from "@/components/ui/status-badge";
import type { Order } from "@shared/schema";

export default function Orders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  
  const limit = 10;

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ["/api/orders", { page, status, limit }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(status && { status }),
      });
      const response = await fetch(`/api/orders?${params}`);
      return response.json();
    },
  });

  const columns = [
    {
      key: "id" as keyof Order,
      label: "Order ID",
      render: (value: string) => (
        <span className="font-mono text-sm">{value.slice(0, 8)}...</span>
      ),
    },
    {
      key: "userId" as keyof Order,
      label: "Customer",
      render: (value: string) => (
        <span className="text-sm">{value ? value.slice(0, 8) + "..." : "Guest"}</span>
      ),
    },
    {
      key: "total" as keyof Order,
      label: "Total",
      render: (value: string) => (
        <span className="font-medium">${value}</span>
      ),
    },
    {
      key: "status" as keyof Order,
      label: "Status",
      render: (value: string) => (
        <StatusBadge status={value as any}>
          {value}
        </StatusBadge>
      ),
    },
    {
      key: "createdAt" as keyof Order,
      label: "Created At",
      render: (value: Date) => (
        <span className="text-sm">{new Date(value).toLocaleDateString()}</span>
      ),
    },
  ];

  const totalPages = Math.ceil((ordersData?.total || 0) / limit);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Order Management</CardTitle>
            <Button data-testid="button-add-order">
              <i className="fas fa-plus mr-1"></i>
              New Order
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filter */}
          <div className="mb-4">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Orders Table */}
          {isLoading ? (
            <div className="flex items-center justify-center h-64">Loading orders...</div>
          ) : (
            <>
              <DataTable
                data={ordersData?.orders || []}
                columns={columns}
              />

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, ordersData?.total || 0)} of {ordersData?.total || 0} orders
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    data-testid="button-previous-page"
                  >
                    Previous
                  </Button>
                  <span className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded">
                    {page}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
