// components/ProfileModal.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  User,
  Mail,
  Lock,
  Shield,
  Eye,
  EyeOff,
  Calendar,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileData {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  created_at: string;
  last_login?: string;
}

export function ProfileModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { user, roles, permissions, hasRole, updateProfile, changePassword } =
    useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  // Reset form when user changes
  const resetFormData = () => {
    setFormData({
      name: user?.name || "",
      current_password: "",
      password: "",
      password_confirmation: "",
    });
  };

  const handleProfileUpdate = async () => {
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      setLoading(true);
      const result = await updateProfile(formData.name);
      if (result.success) {
        toast.success("Profile updated successfully!");
        setActiveTab("overview"); // Switch to overview
      } else {
        toast.error(result.message || "Update failed");
      }
    } catch (error) {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (formData.password !== formData.password_confirmation) {
      toast.error("Passwords don't match");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      const result = await changePassword({
        current_password: formData.current_password,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });

      if (result.success) {
        toast.success("Password changed successfully!");
        resetFormData();
        setActiveTab("overview");
      } else {
        toast.error(result.message || "Password change failed");
      }
    } catch (error) {
      toast.error("Password change failed");
    } finally {
      setLoading(false);
    }
  };

  const profileData: ProfileData = {
    id: user?.id || 0,
    name: user?.name || "",
    email: user?.email || "",
    roles: roles,
    permissions: permissions,
    created_at: user?.created_at || "2025-01-01",
    last_login: user?.last_login || "2026-01-03 22:00",
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Settings
          </DialogTitle>
          <DialogDescription>
            Manage your account information across different sections
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col max-h-[calc(90vh-120px)] overflow-hidden">
          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:shadow-md"
              >
                <User className="h-4 w-4 mr-1" />
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className="data-[state=active]:shadow-md"
              >
                <Mail className="h-4 w-4 mr-1" />
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="data-[state=active]:shadow-md"
              >
                <Lock className="h-4 w-4 mr-1" />
                Security
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent
              value="overview"
              className="flex-1 overflow-y-auto mt-4 p-1"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Account Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  <div className="space-y-2 text-center md:text-left">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto md:mx-0">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg">
                      {profileData.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {profileData.email}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                        Role
                      </span>
                      <div className="inline-flex items-center gap-2 mt-1 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm">
                        <Shield className="h-4 w-4" />
                        {profileData.roles[0]?.toUpperCase() || "USER"}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground block">
                          Member Since
                        </span>
                        <strong>{profileData.created_at}</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">
                          Permissions
                        </span>
                        <span className="font-mono text-xs bg-muted px-2 py-1 rounded-md">
                          {profileData.permissions.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {profileData.last_login && (
                    <div className="space-y-2">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                        Activity
                      </span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Last Login:{" "}
                            <strong>{profileData.last_login}</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent
              value="profile"
              className="flex-1 overflow-y-auto mt-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Update Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="max-w-md">
                    <Label className="text-base font-semibold mb-3 block">
                      Display Name
                    </Label>
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter your full name"
                      className="text-lg py-6"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      This name appears throughout the application in headers,
                      sidebars, and notifications
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent
              value="security"
              className="flex-1 overflow-y-auto mt-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Change Password
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="grid gap-4 max-w-md">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Current Password
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={formData.current_password}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              current_password: e.target.value,
                            })
                          }
                          placeholder="Enter current password"
                          className="pr-12"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 p-0 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        New Password
                      </Label>
                      <Input
                        type="password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        placeholder="Enter new password (min 6 characters)"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Confirm New Password
                      </Label>
                      <Input
                        type="password"
                        value={formData.password_confirmation}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            password_confirmation: e.target.value,
                          })
                        }
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Action Buttons - Page-wise */}
        <DialogFooter className="justify-start gap-3 p-6 border-t bg-muted/50 mt-4">
          {activeTab === "overview" && (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}

          {activeTab === "profile" && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTab("overview")}
              >
                ← Back
              </Button>
              <Button
                onClick={handleProfileUpdate}
                disabled={
                  loading ||
                  !formData.name.trim() ||
                  formData.name === user?.name
                }
                className="gap-2 flex-1"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  "Update Profile"
                )}
              </Button>
            </>
          )}

          {activeTab === "security" && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTab("overview")}
              >
                ← Back
              </Button>
              <Button
                onClick={handlePasswordChange}
                disabled={
                  loading ||
                  !formData.current_password ||
                  formData.password.length < 6 ||
                  formData.password !== formData.password_confirmation
                }
                variant="outline"
                className="gap-2 flex-1"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Changing...
                  </>
                ) : (
                  "Change Password"
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
