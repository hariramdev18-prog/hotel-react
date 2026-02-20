import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Settings,
  FileText,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";

export default function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  console.log(user);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      name: user?.name || "",
    }));
  }, [user?.name]);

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
        setFormData({
          name: user?.name || "",
          current_password: "",
          password: "",
          password_confirmation: "",
        });
      } else {
        toast.error(result.message || "Password change failed");
      }
    } catch (error) {
      toast.error("Password change failed");
    } finally {
      setLoading(false);
    }
  };

  const profileData = {
    id: user?.id || 0,
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "",
    created_at: user?.created_at || "2025-01-01",
    last_login: user?.last_login || "Today",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* <Sidebar /> */}

      <div className="">
        <Header sidebarWidth={260} />

        <main className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
          {/* Profile Header Section */}
          <Card className="overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 px-8 py-12">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                <div className="w-32 h-32 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center shadow-2xl">
                  <User className="h-16 w-16 text-white" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-4xl font-bold text-foreground mb-2">
                    {profileData.name}
                  </h1>
                  <p className="text-xl text-muted-foreground mb-4">
                    {profileData.email}
                  </p>
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/80 backdrop-blur-sm text-primary font-semibold text-base border-2 border-primary/30 shadow-md">
                    <Shield className="h-5 w-5" />
                    {profileData.role?.toUpperCase() || "USER"}
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
                  <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                    {/* {profileData.permissions.length} */}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">
                    Permissions
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 p-6 rounded-xl border border-purple-200/50 dark:border-purple-800/50">
                  <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                    {/* {profileData.roles.length} */}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium uppercase tracking-wide">
                    Roles
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 p-6 rounded-xl border border-green-200/50 dark:border-green-800/50">
                  <Calendar className="h-8 w-8 text-green-600 dark:text-green-400 mb-3" />
                  <div className="text-sm font-semibold text-foreground mb-1">
                    Member Since
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {profileData.created_at}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 p-6 rounded-xl border border-orange-200/50 dark:border-orange-800/50">
                  <Activity className="h-8 w-8 text-orange-600 dark:text-orange-400 mb-3" />
                  <div className="text-sm font-semibold text-foreground mb-1">
                    Last Login
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {profileData.last_login}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Update Section */}
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-2xl">
                    <Mail className="h-6 w-6 text-primary" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold mb-3 block">
                        Display Name
                      </Label>
                      <Input
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Enter your full name"
                        className="text-base h-12 px-4"
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        This name will appear throughout the application
                      </p>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button
                        onClick={handleProfileUpdate}
                        disabled={
                          loading ||
                          !formData.name.trim() ||
                          formData.name === user?.name
                        }
                        className="px-8"
                      >
                        {loading ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                            Saving...
                          </>
                        ) : (
                          "Update Profile"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-2xl">
                    <Lock className="h-6 w-6 text-primary" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="space-y-6 max-w-lg">
                    <div>
                      <Label className="text-base font-semibold mb-3 block">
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
                          className="pr-12 h-12 px-4"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 p-0"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-3 block">
                        New Password
                      </Label>
                      <Input
                        type="password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        placeholder="Enter new password (min 6 characters)"
                        className="h-12 px-4"
                      />
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-3 block">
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
                        className="h-12 px-4"
                      />
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button
                        onClick={handlePasswordChange}
                        disabled={
                          loading ||
                          !formData.current_password ||
                          formData.password.length < 6 ||
                          formData.password !== formData.password_confirmation
                        }
                        className="px-8"
                      >
                        {loading ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                            Changing...
                          </>
                        ) : (
                          "Change Password"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Quick Actions */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 text-base"
                    asChild
                  >
                    <Link to="/settings">
                      <Settings className="h-5 w-5 mr-3" />
                      System Settings
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 text-base"
                    asChild
                  >
                    <Link to="/activity">
                      <FileText className="h-5 w-5 mr-3" />
                      Activity Log
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 text-base"
                    disabled
                  >
                    <Lock className="h-5 w-5 mr-3" />
                    API Tokens
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                        <Shield className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold text-base">
                          Account Security
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Keep your account safe
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Enable two-factor authentication and regularly update your
                      password to maintain account security.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
