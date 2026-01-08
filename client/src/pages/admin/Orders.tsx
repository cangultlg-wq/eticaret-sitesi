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
  const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
  const [orders, setOrders] = useState([
    {
      id: 1,
      userId: 1,
      userName: "Tolga Cangül",
      userEmail: "cangultlg@gmail.com",
      totalAmount: "250.00",
      status: "completed",
      createdAt: new Date("2026-01-05"),
      items: [
        { id: 1, productName: "Product 1", quantity: 2, price: "125.00" },
      ],
    },
    {
      id: 2,
      userId: 2,
      userName: "John Doe",
      userEmail: "john@example.com",
      totalAmount: "150.00",
      status: "pending",
      createdAt: new Date("2026-01-06"),
      items: [
        { id: 2, productName: "Product 2", quantity: 1, price: "150.00" },
      ],
    },
    {
      id: 3,
      userId: 3,
      userName: "Jane Smith",
      userEmail: "jane@example.com",
      totalAmount: "300.00",
      status: "cancelled",
      createdAt: new Date("2026-01-07"),
      items: [
        { id: 3, productName: "Product 3", quantity: 3, price: "100.00" },
      ],
    },
  ]);

  const handleDeleteOrder = (orderId: number) => {
    if (confirm("Are you sure you want to delete this order?")) {
      setDeletingOrderId(orderId);
      setTimeout(() => {
        setOrders(orders.filter(o => o.id !== orderId));
        toast.success("Order deleted successfully!");
        setDeletingOrderId(null);
        setSelectedOrder(null);
      }, 300);
    }
  };

  const handleSendResponse = () => {
    if (!responseText.trim()) {
      toast.error("Please enter a response message");
      return;
    }
    toast.success("Response sent to customer!");
    setResponseText("");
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

        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="border-2">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold">Order #{order.id}</h3>
                        {getStatusIcon(order.status)}
                        {getStatusBadge(order.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Customer</p>
                          <p className="font-semibold">{order.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.userEmail}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Date</p>
                          <p className="font-semibold">
                            {order.createdAt.toLocaleDateString("en-US")}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Items</p>
                          <p className="font-semibold">
                            {order.items.length} item(s)
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total</p>
                          <p className="font-bold text-primary text-lg">
                            ${parseFloat(order.totalAmount).toFixed(2)}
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
                        disabled={deletingOrderId === order.id}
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
              <DialogTitle>Order Details - #{selectedOrder?.id}</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="font-bold mb-3">Customer Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Name</p>
                      <p className="font-semibold">{selectedOrder.userName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-semibold">{selectedOrder.userEmail}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Order Date</p>
                      <p className="font-semibold">
                        {selectedOrder.createdAt.toLocaleDateString("en-US")}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className="font-semibold">
                        {getStatusBadge(selectedOrder.status)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-bold mb-3">Order Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-semibold">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="font-bold">
                          ${parseFloat(item.price).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-lg">Total Amount</p>
                    <p className="font-bold text-2xl text-primary">
                      ${parseFloat(selectedOrder.totalAmount).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Send Response Section */}
                <div className="border rounded-lg p-4 bg-blue-50">
                  <h3 className="font-bold mb-3">Send Product Code to Customer</h3>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="response">Product Code / Message</Label>
                      <Textarea
                        id="response"
                        placeholder="Enter product code or any message for the customer (e.g., Product Code: ABC123XYZ)..."
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        className="mt-2"
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={handleSendResponse}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Send to Customer
                    </Button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => handleDeleteOrder(selectedOrder.id)}
                    disabled={deletingOrderId === selectedOrder.id}
                  >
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
