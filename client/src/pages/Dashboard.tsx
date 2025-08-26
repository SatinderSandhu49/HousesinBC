import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Lead, WebinarSignup, Blog, InsertBlog, NewsletterSubscription } from "@shared/schema";
import { insertBlogSchema } from "@shared/schema";
import {
  PlusCircle,
  Edit,
  Trash2,
  TrendingUp,
  Users,
  Calendar,
  FileText,
  Eye,
  BarChart3,
  PieChart,
  LogOut,
  Settings,
  FileType,
  Image,
  Edit2,
  Globe2,
} from "lucide-react";
import AdminLogin from "@/components/AdminLogin";
import PasswordChangeModal from "@/components/PasswordChangeModal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { Link } from "wouter";

interface AnalyticsStats {
  totalLeads: number;
  guideDownloads: number;
  webinarSignups: number;
  calculatorUses: number;
  newsletterSubscriptions?: number;
}

// Helper functions
const getSourceBadgeColor = (source: string) => {
  switch (source) {
    case "landing":
      return "bg-blue-100 text-blue-800";
    case "incentives":
      return "bg-green-100 text-green-800";
    case "mortgage":
      return "bg-orange-100 text-orange-800";
    case "pricing":
      return "bg-purple-100 text-purple-800";
    case "blog":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getSourceColor = (source: string) => {
  switch (source) {
    case "landing":
      return "#3b82f6";
    case "incentives":
      return "#10b981";
    case "mortgage":
      return "#f59e0b";
    case "pricing":
      return "#8b5cf6";
    case "blog":
      return "#6b7280";
    default:
      return "#6b7280";
  }
};

const getSourceClass = (source: string) => {
  switch (source) {
    case "landing":
      return "bg-blue-100 text-blue-800";
    case "incentives":
      return "bg-green-100 text-green-800";
    case "mortgage":
      return "bg-orange-100 text-orange-800";
    case "pricing":
      return "bg-purple-100 text-purple-800";
    case "blog":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const formatSourceLabel = (source: string) => {
  switch (source) {
    case "landing":
      return "Landing Page";
    case "incentives":
      return "Incentives";
    case "mortgage":
      return "Mortgage Calculator";
    case "pricing":
      return "Pricing";
    case "blog":
      return "Blog";
    default:
      return source;
  }
};

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [isCreateBlogOpen, setIsCreateBlogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Blog form - moved before conditional returns
  const blogForm = useForm<InsertBlog>({
    resolver: zodResolver(insertBlogSchema),
    defaultValues: {
      title: "",
      content: "",
      excerpt: "",
      image_url: "",
      published: false,
    },
  });

  // Fetch analytics stats
  const { data: stats, isLoading: statsLoading } = useQuery<AnalyticsStats>({
    queryKey: ["/api/analytics/stats"],
  });

  // Fetch leads
  const { data: leads = [], isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  // Fetch webinar signups
  const { data: webinarSignups = [], isLoading: webinarLoading } = useQuery<
    WebinarSignup[]
  >({
    queryKey: ["/api/webinar"],
  });

  // Fetch blogs
  const { data: blogs = [], isLoading: blogsLoading } = useQuery<Blog[]>({
    queryKey: ["/api/blogs"],
  });

  // Fetch newsletter subscriptions
  const { data: newsletterSubs = [], isLoading: newsletterLoading } = useQuery<NewsletterSubscription[]>({
    queryKey: ["/api/newsletter"],
    retry: false,
  });

  // Delete lead mutation
  const deleteLead = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/leads/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/stats"] });
      toast({
        title: "Success",
        description: "Lead deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete lead",
        variant: "destructive",
      });
    },
  });

  // Blog mutations
  const createBlog = useMutation({
    mutationFn: (data: InsertBlog) => apiRequest("POST", "/api/blogs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs"] });
      setIsCreateBlogOpen(false);
      blogForm.reset();
      toast({
        title: "Success",
        description: "Blog post created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create blog post",
        variant: "destructive",
      });
    },
  });

  const updateBlog = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<InsertBlog> }) =>
      apiRequest("PUT", `/api/blogs/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs"] });
      setEditingBlog(null);
      blogForm.reset();
      toast({
        title: "Success",
        description: "Blog post updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update blog post",
        variant: "destructive",
      });
    },
  });

  const deleteBlog = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/blogs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs"] });
      toast({
        title: "Success",
        description: "Blog post deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete blog post",
        variant: "destructive",
      });
    },
  });

  // Blog form handlers
  const onBlogSubmit = (data: InsertBlog) => {
    if (editingBlog) {
      updateBlog.mutate({ id: editingBlog.id, data });
    } else {
      createBlog.mutate(data);
    }
  };

  const handleEditBlog = (blog: Blog) => {
    setEditingBlog(blog);
    blogForm.reset({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt || "",
      image_url: blog.image_url || "",
      published: blog.published || false,
    });
    setIsCreateBlogOpen(true);
  };

  const handleCloseBlogDialog = () => {
    setIsCreateBlogOpen(false);
    setEditingBlog(null);
    blogForm.reset();
  };

  // Export leads functionality
  const exportLeads = () => {
    const csvContent = [
      ["Name", "Email", "Phone", "Source", "Webinar Opted", "Date"],
      ...leads.map((lead) => [
        lead.name,
        lead.email,
        lead.phone,
        formatSourceLabel(lead.source),
        lead.webinar_optin ? "Yes" : "No",
        lead.created_at
          ? new Date(lead.created_at).toLocaleDateString()
          : "N/A",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSource =
      sourceFilter === "all" || lead.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  // Analytics calculations
  const analyticsData = useMemo(() => {
    // Lead source distribution
    const sourceData = leads.reduce(
      (acc, lead) => {
        acc[lead.source] = (acc[lead.source] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const leadSourceChart = Object.entries(sourceData).map(
      ([source, count]) => ({
        name: formatSourceLabel(source),
        value: count,
        color: getSourceColor(source),
      }),
    );

    // Monthly lead trends (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().slice(0, 7);
      const monthLeads = leads.filter(
        (lead) =>
          lead.created_at && lead.created_at.toString().startsWith(monthKey),
      );
      monthlyData.push({
        month: date.toLocaleDateString("en-US", { month: "short" }),
        leads: monthLeads.length,
        webinars: webinarSignups.filter(
          (signup) =>
            signup.created_at &&
            signup.created_at.toString().startsWith(monthKey),
        ).length,
      });
    }

    // Conversion metrics
    const webinarOptins = leads.filter((lead) => lead.webinar_optin).length;
    const conversionRate =
      leads.length > 0 ? (webinarOptins / leads.length) * 100 : 0;

    // Blog engagement
    const publishedBlogs = blogs.filter((blog) => blog.published).length;
    const draftBlogs = blogs.length - publishedBlogs;

    return {
      leadSourceChart,
      monthlyData,
      conversionRate,
      publishedBlogs,
      draftBlogs,
      totalEngagement: leads.length + webinarSignups.length,
    };
  }, [leads, webinarSignups, blogs]);

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await fetch("/api/admin/status");
        const data = await response.json();
        setIsAuthenticated(data.isAuthenticated);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Handle login success
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    queryClient.invalidateQueries();
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/admin/logout", {});
      setIsAuthenticated(false);
      queryClient.clear();
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out",
      });
    } catch (error) {
      toast({
        title: "Logout Error",
        description: "Failed to logout properly",
        variant: "destructive",
      });
    }
  };

  // Show loading state while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  if (statsLoading || leadsLoading || webinarLoading || blogsLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Lead Generation Dashboard
            </h1>
            <p className="text-slate-600 text-lg">
              Track conversions, manage content, and grow your BC home buyer audience
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => setShowPasswordModal(true)}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>Change Password</span>
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2 text-red-600 border-red-200 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>

        {/* Lead Generation Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {/* Total Leads */}
          <Link href="/dashboard/leads">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Users className="w-5 h-5 text-blue-700" />
                      <span className="text-sm font-semibold text-blue-800 uppercase tracking-wide">Total Leads</span>
                    </div>
                    <div className="text-4xl font-bold text-blue-900 mb-2">{stats?.totalLeads || 0}</div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-emerald-700 font-medium">All sources combined</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-blue-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <Users className="w-8 h-8 text-blue-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Guide Downloads */}
          <Link href="/dashboard/guide-downloads">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-50 to-emerald-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <FileText className="w-5 h-5 text-emerald-700" />
                      <span className="text-sm font-semibold text-emerald-800 uppercase tracking-wide">Guide Downloads</span>
                    </div>
                    <div className="text-4xl font-bold text-emerald-900 mb-2">{analyticsData.leadSourceChart.find(item => item.name === 'Landing Page')?.value || 0}</div>
                    <div className="flex items-center space-x-1">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-blue-700 font-medium">First-time buyers</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-emerald-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <FileText className="w-8 h-8 text-emerald-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Webinar Signups */}
          <Link href="/dashboard/webinar-signups">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Calendar className="w-5 h-5 text-purple-700" />
                      <span className="text-sm font-semibold text-purple-800 uppercase tracking-wide">Webinar Signups</span>
                    </div>
                    <div className="text-4xl font-bold text-purple-900 mb-2">{stats?.webinarSignups || 0}</div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4 text-orange-600" />
                      <span className="text-sm text-orange-700 font-medium">Active engagement</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-purple-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <Calendar className="w-8 h-8 text-purple-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Newsletter Subscriptions */}
          <Link href="/dashboard/newsletter-subscriptions">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-orange-50 to-orange-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Globe2 className="w-5 h-5 text-orange-700" />
                      <span className="text-sm font-semibold text-orange-800 uppercase tracking-wide">Newsletter Subs</span>
                    </div>
                    <div className="text-4xl font-bold text-orange-900 mb-2">{stats?.newsletterSubscriptions || 0}</div>
                    <div className="flex items-center space-x-1">
                      <Eye className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-purple-700 font-medium">Blog readers</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-orange-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <Globe2 className="w-8 h-8 text-orange-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Appointments */}
          <Link href="/dashboard/appointments">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-teal-50 to-teal-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Calendar className="w-5 h-5 text-teal-700" />
                      <span className="text-sm font-semibold text-teal-800 uppercase tracking-wide">Appointments</span>
                    </div>
                    <div className="text-4xl font-bold text-teal-900 mb-2">{stats?.appointments || 0}</div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4 text-teal-600" />
                      <span className="text-sm text-teal-700 font-medium">Property viewings</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-teal-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <Calendar className="w-8 h-8 text-teal-700" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Charts Section - 50/50 Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Lead Source Distribution */}
          <Card className="border-0 shadow-xl bg-white hover:shadow-2xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-t-lg pb-4">
              <CardTitle className="flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-slate-700" />
                <span className="text-slate-900 font-semibold">Lead Sources</span>
              </CardTitle>
              <p className="text-slate-700 text-sm">Distribution of leads by source</p>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={analyticsData.leadSourceChart}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }: any) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {analyticsData.leadSourceChart.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trends */}
          <Card className="border-0 shadow-xl bg-white hover:shadow-2xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-t-lg pb-4">
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-slate-700" />
                <span className="text-slate-900 font-semibold">Monthly Trends</span>
              </CardTitle>
              <p className="text-slate-700 text-sm">Lead generation trends over time</p>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="leads"
                      stackId="1"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.6}
                    />
                    <Area
                      type="monotone"
                      dataKey="webinars"
                      stackId="1"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Leads - Full Width */}
        <div className="mb-8">
          <Card className="border-0 shadow-xl bg-white hover:shadow-2xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-blue-700" />
                    <span className="text-blue-900 font-semibold">Recent Leads</span>
                  </CardTitle>
                  <p className="text-blue-700 text-sm">Latest potential customers and their source</p>
                </div>
                <Button variant="outline" size="sm" className="text-blue-700 border-blue-200 hover:bg-blue-50">
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex gap-4 mb-4">
                  <Input
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                  />
                  <Select value={sourceFilter} onValueChange={setSourceFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      <SelectItem value="landing">Landing Page</SelectItem>
                      <SelectItem value="incentives">Incentives</SelectItem>
                      <SelectItem value="mortgage">Mortgage</SelectItem>
                      <SelectItem value="pricing">Pricing</SelectItem>
                      <SelectItem value="blog">Blog</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {filteredLeads && filteredLeads.length > 0 ? (
                  <div className="space-y-1">
                    {filteredLeads.slice(0, 10).map((lead) => (
                      <div key={lead.id} className="flex items-center justify-between p-4 hover:bg-blue-25 border-b border-blue-50 last:border-b-0 transition-colors">
                        <div className="flex-1">
                          <div className="font-semibold text-slate-900">{lead.name}</div>
                          <div className="text-sm text-slate-600">{lead.email}</div>
                          <div className="text-xs text-blue-600 font-medium mt-1">
                            Source: {formatSourceLabel(lead.source)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500">
                            {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
                          </div>
                          <Badge variant="secondary" className={`mt-1 ${getSourceClass(lead.source)}`}>
                            {formatSourceLabel(lead.source)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500">
                    <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No leads found</p>
                    <p className="text-sm">Start promoting your services to generate leads</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Blog Management */}
          <Card className="xl:col-span-2 border-0 shadow-lg bg-white">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-slate-600" />
                  <span>Content Management</span>
                </CardTitle>
                <Dialog
                  open={isCreateBlogOpen}
                  onOpenChange={setIsCreateBlogOpen}
                >
                  <DialogTrigger asChild>
                    <Button
                      className="bg-blue-600 hover:bg-blue-700"
                      style={{ color: "#ffffff" }}
                    >
                      <PlusCircle
                        className="w-4 h-4 mr-2"
                        style={{ color: "#ffffff" }}
                      />
                      Create Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                    <DialogHeader className="text-center pb-4">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <DialogTitle className="text-xl font-bold text-slate-800">
                          {editingBlog ? "Edit" : "Create"} Blog Post
                        </DialogTitle>
                      </div>
                      <DialogDescription className="text-slate-600">
                        Share valuable insights with your real estate audience
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...blogForm}>
                      <form
                        onSubmit={blogForm.handleSubmit(onBlogSubmit)}
                        className="space-y-6"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={blogForm.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                  <FileType className="w-4 h-4" />
                                  Title
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Enter an engaging blog title..."
                                    className="h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={blogForm.control}
                            name="excerpt"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                  <FileText className="w-4 h-4" />
                                  Excerpt
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Brief description for preview..."
                                    className="h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                                    value={field.value || ""}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                    ref={field.ref}
                                    name={field.name}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={blogForm.control}
                            name="image_url"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                  <Image className="w-4 h-4" />
                                  Featured Image URL
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="https://example.com/image.jpg"
                                    className="h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                                    value={field.value || ""}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                    ref={field.ref}
                                    name={field.name}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={blogForm.control}
                          name="content"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <Edit2 className="w-4 h-4" />
                                Content
                              </FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Write your blog content here... Share insights about BC real estate, first-time buyer tips, market trends, and more."
                                  className="min-h-[250px] border-slate-200 focus:border-blue-500 focus:ring-blue-500 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                              <div className="text-xs text-slate-500 mt-1">
                                Characters: {field.value?.length || 0}
                              </div>
                            </FormItem>
                          )}
                        />

                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <FormField
                            control={blogForm.control}
                            name="published"
                            render={({ field }) => (
                              <FormItem className="flex items-center justify-between">
                                <div className="space-y-1">
                                  <FormLabel className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Globe2 className="w-4 h-4" />
                                    Publication Status
                                  </FormLabel>
                                  <p className="text-xs text-slate-500">
                                    {field.value
                                      ? "Post will be visible to all visitors"
                                      : "Save as draft for later"}
                                  </p>
                                </div>
                                <FormControl>
                                  <div className="flex items-center space-x-3">
                                    <Switch
                                      checked={field.value || false}
                                      onCheckedChange={field.onChange}
                                      className="data-[state=checked]:bg-blue-600"
                                    />
                                    <span
                                      className={`text-sm font-medium ${field.value ? "text-blue-600" : "text-slate-500"}`}
                                    >
                                      {field.value ? "Publish" : "Draft"}
                                    </span>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="flex gap-3 pt-6">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseBlogDialog}
                            className="flex-1 h-11 border-slate-300 text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={
                              createBlog.isPending || updateBlog.isPending
                            }
                            className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                          >
                            {createBlog.isPending || updateBlog.isPending ? (
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                {editingBlog ? "Updating..." : "Creating..."}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                {editingBlog ? "Update" : "Create"} Post
                              </div>
                            )}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {blogs.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">
                      No blog posts yet
                    </h3>
                    <p className="text-slate-500">
                      Create your first blog post to get started
                    </p>
                  </div>
                ) : (
                  blogs.slice(0, 5).map((blog) => (
                    <div
                      key={blog.id}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-slate-900 truncate">
                          {blog.title}
                        </h4>
                        <p className="text-sm text-slate-500 truncate">
                          {blog.excerpt || "No excerpt"}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant={blog.published ? "default" : "secondary"}
                            className="text-xs"
                            style={{ color: "#ffffff" }}
                          >
                            {blog.published ? "Published" : "Draft"}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {blog.created_at
                              ? new Date(blog.created_at).toLocaleDateString()
                              : "-"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditBlog(blog)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteBlog.mutate(blog.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

       
        </div>
      </div>

      {/* Password Change Modal */}
      <PasswordChangeModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
}
