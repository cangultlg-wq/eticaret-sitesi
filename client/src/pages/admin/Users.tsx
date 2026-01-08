import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Edit, Trash2, Ban, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminUsers() {
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editMode, setEditMode] = useState<"balance" | "info" | "create">("balance");
  const utils = trpc.useUtils();

  const { data: users, isLoading } = trpc.admin.users.list.useQuery();

  const updateBalanceMutation = trpc.admin.users.updateBalance.useMutation({
    onSuccess: () => {
      toast.success("Balance updated successfully!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error updating balance");
    },
  });

  const updateUserMutation = trpc.admin.users.update.useMutation({
    onSuccess: () => {
      toast.success("User information updated successfully!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error during update");
    },
  });

  const banUserMutation = trpc.admin.users.ban.useMutation({
    onSuccess: () => {
      toast.success("User banned successfully!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error banning user");
    },
  });

  const unbanUserMutation = trpc.admin.users.unban.useMutation({
    onSuccess: () => {
      toast.success("User ban removed!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error removing ban");
    },
  });

  const deleteUserMutation = trpc.admin.users.delete.useMutation({
    onSuccess: () => {
      toast.success("User deleted successfully!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error deleting user");
    },
  });

  const handleUpdateBalance = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.currentTarget);
    const balance = parseFloat(formData.get("balance") as string);
    updateBalanceMutation.mutate({
      userId: editingUser.id,
      balance,
    });
  };

  const handleUpdateInfo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    updateUserMutation.mutate({
      id: editingUser.id,
      name: name || undefined,
      email: email || undefined,
    });
  };

  const handleBanUser = (userId: number, isBanned: boolean) => {
    if (isBanned) {
      unbanUserMutation.mutate({ id: userId });
    } else {
      banUserMutation.mutate({ id: userId });
    }
  };

  const handleDeleteUser = (userId: number) => {
    if (confirm("Are you sure you want to delete this user?")) {
      deleteUserMutation.mutate({ id: userId });
    }
  };

  const createUserMutation = trpc.admin.users.create.useMutation({
    onSuccess: () => {
      toast.success("User created successfully!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Error creating user");
    },
  });

  const handleCreateUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    createUserMutation.mutate({ name, email, password });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Users</h1>
            <p className="text-muted-foreground mt-2">
              View, edit, ban and manage users
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingUser({ id: null, name: "", email: "", password: "" });
              setEditMode("create");
            }}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          >
            + New User
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/3 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : users && users.length > 0 ? (
          <div className="space-y-4">
            {users.map((user: any) => (
              <Card key={user.id} className={user.isBanned ? "opacity-60" : ""}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {user.isBanned ? (
                          <AlertCircle className="h-6 w-6 text-red-500" />
                        ) : (
                          <Edit className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">
                            {user.name || "Unnamed User"}
                          </h3>
                          <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                            {user.role === "admin" ? "Admin" : "User"}
                          </Badge>
                          {user.isBanned && (
                            <Badge variant="destructive">Banned</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {user.email || "No email provided"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Registered: {new Date(user.createdAt).toLocaleDateString("en-US")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-1">Balance</p>
                        <p className="text-2xl font-bold text-primary">
                          ₺{parseFloat(user.balance || "0").toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingUser(user);
                            setEditMode("balance");
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          variant={user.isBanned ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleBanUser(user.id, user.isBanned)}
                          disabled={unbanUserMutation.isPending || banUserMutation.isPending}
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          {user.isBanned ? "Remove Ban" : "Ban"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                          disabled={deleteUserMutation.isPending}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">
                Henüz kullanıcı bulunmuyor.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editMode === "balance" ? "Update Balance" : editMode === "create" ? "Create New User" : "Edit User Information"}
              </DialogTitle>
            </DialogHeader>
            {editingUser && (
              <>
                {editMode === "create" ? (
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Full Name"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Email"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="At least 6 characters"
                        required
                        minLength={6}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                      {createUserMutation.isPending ? "Oluşturuluyor..." : "Kullanıcı Oluştur"}
                    </Button>
                  </form>
                ) : editMode === "balance" ? (
                  <form onSubmit={handleUpdateBalance} className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-4">
                        <strong>{editingUser.name || "Unnamed User"}</strong> - Set new balance
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="balance">New Balance ($) *</Label>
                      <Input
                        id="balance"
                        name="balance"
                        type="number"
                        step="0.01"
                        min="0"
                        defaultValue={parseFloat(editingUser.balance || "0").toFixed(2)}
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={updateBalanceMutation.isPending}
                    >
                      {updateBalanceMutation.isPending ? "Updating..." : "Update"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleUpdateInfo} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        defaultValue={editingUser.name || ""}
                        placeholder="Full Name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        defaultValue={editingUser.email || ""}
                        placeholder="Email"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={updateUserMutation.isPending}
                    >
                      {updateUserMutation.isPending ? "Updating..." : "Update"}
                    </Button>
                  </form>
                )}
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
