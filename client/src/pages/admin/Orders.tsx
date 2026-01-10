import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Eye, Trash2, CheckCircle, Clock, XCircle, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminOrders() {
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [responseText, setResponseText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const utils = trpc.useUtils();

  // Fetch orders from backend
  const { data: orders, isLoading } = trpc.admin.orders.list.useQuery();
  
  // Filter orders by status
  const filteredOrders = statusFilter 
    ? orders?.filter((order: any) => order.status === statusFilter) 
    : orders;

  const deleteOrderMutation = trpc.admin.orders.delete.useMutation({
    onSuccess: () => {
      toast.success("Order deleted successfully!");
      utils.admin.orders.list.invalidate();
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error deleting order");
    },
  });

  const sendProductCodeMutation = trpc.admin.orders.sendProductCode.useMutation({
    onSuccess: () => {
      toast.success("Product code sent to customer!");
      setResponseText("");
      utils.admin.orders.list.invalidate();
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error sending product code");
    },
  });

  const markAsCompletedMutation = trpc.admin.orders.markAsCompleted.useMutation({
    onSuccess: () => {
      toast.success("Order marked as completed!");
      utils.admin.orders.list.invalidate();
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error marking order as completed");
    },
  });

  const cancelOrderMutation = trpc.admin.orders.cancel.useMutation({
    onSuccess: () => {
      toast.success("Order cancelled and refund processed!");
      utils.admin.orders.list.invalidate();
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error cancelling order");
    },
  });

  const handleDeleteOrder = (orderId: number) => {
    if (confirm("Are you sure you want to delete this order?")) {
      deleteOrderMutation.mutate({ id: orderId });
    }
  };

  const handleSendResponse = () => {
    if (!responseText.trim()) {
      toast.error("Please enter a product code or message");
      return;
    }
    if (!selectedOrder) return;

    sendProductCodeMutation.mutate({
      orderId: selectedOrder.id,
      productCode: responseText,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-600">Completed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-600">Pending</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground mt-2">
            View and manage all customer orders
          </p>
        </div>

        {/* Filter Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-3">
              <Button
                variant={statusFilter === null ? "default" : "outline"}
                onClick={() => setStatusFilter(null)}
              >
                All Orders
              </Button>
              <Button
                variant={statusFilter === "pending" ? "default" : "outline"}
                onClick={() => setStatusFilter("pending")}
                className={statusFilter === "pending" ? "bg-yellow-600" : ""}
              >
                Pending
              </Button>
              <Button
                variant={statusFilter === "completed" ? "default" : "outline"}
                onClick={() => setStatusFilter("completed")}
                className={statusFilter === "completed" ? "bg-green-600" : ""}
              >
                Completed
              </Button>
              <Button
                variant={statusFilter === "cancelled" ? "default" : "outline"}
                onClick={() => setStatusFilter("cancelled")}
                className={statusFilter === "cancelled" ? "bg-red-600" : ""}
              >
                Cancelled
              </Button>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/3 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredOrders && filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order: any) => (
              <Card key={order.id} className="border-2">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold">Order #{String(order.id).padStart(1, '0')}</h3>
                        {getStatusIcon(order.status)}
                        {getStatusBadge(order.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">User ID</p>
                          <p className="font-semibold">{order.userId}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Date</p>
                          <p className="font-semibold">
                            {new Date(order.createdAt).toLocaleDateString("en-US")}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total</p>
                          <p className="font-bold text-primary text-lg">
                            ${parseFloat(order.totalAmount).toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Product Code</p>
                          <p className="font-semibold">
                            {order.productCode || "Not sent"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteOrder(order.id)}
                        disabled={deleteOrderMutation.isPending}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No orders found</p>
            </CardContent>
          </Card>
        )}

        {/* Order Details Dialog */}
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Order Details - #{String(selectedOrder?.id).padStart(1, '0')}</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-6">
                {/* Order Info */}
                <div>
                  <h3 className="font-bold mb-3">Order Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Order ID</p>
                      <p className="font-semibold">{selectedOrder.id}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">User ID</p>
                      <p className="font-semibold">{selectedOrder.userId}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Amount</p>
                      <p className="font-semibold">
                        ${parseFloat(selectedOrder.totalAmount).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className="font-semibold">
                        {getStatusBadge(selectedOrder.status)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Order Date</p>
                      <p className="font-semibold">
                        {new Date(selectedOrder.createdAt).toLocaleDateString("en-US")}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Product Code</p>
                      <p className="font-semibold">
                        {selectedOrder.productCode || "Not sent"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Send Product Code */}
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="font-bold mb-3">Send Product Code to Customer</h3>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="productCode">Product Code or Message</Label>
                      <Textarea
                        id="productCode"
                        placeholder="Enter product code or delivery instructions..."
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={handleSendResponse}
                      disabled={sendProductCodeMutation.isPending}
                      className="w-full"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Send to Customer
                    </Button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 flex-col">
                  <div className="flex gap-2">
                    <Button
                      onClick={() => markAsCompletedMutation.mutate({ orderId: selectedOrder.id })}
                      disabled={markAsCompletedMutation.isPending || selectedOrder.status === "completed"}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Mark as Completed
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (confirm("Are you sure you want to cancel this order? The customer will be refunded.")) {
                          cancelOrderMutation.mutate({ orderId: selectedOrder.id });
                        }
                      }}
                      disabled={cancelOrderMutation.isPending || selectedOrder.status === "cancelled"}
                      className="flex-1"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel Order
                    </Button>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      handleDeleteOrder(selectedOrder.id);
                    }}
                    disabled={deleteOrderMutation.isPending}
                    className="w-full"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Order
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
