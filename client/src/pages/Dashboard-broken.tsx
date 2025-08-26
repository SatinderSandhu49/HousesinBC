import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Lead, WebinarSignup, Blog, InsertBlog } from "@shared/schema";
import { insertBlogSchema } from "@shared/schema";
import { PlusCircle, Edit, Trash2, TrendingUp, Users, Calendar, FileText, Eye, BarChart3, PieChart } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Cell, Pie, LineChart, Line, AreaChart, Area } from "recharts";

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
    case "landing": return "bg-blue-100 text-blue-800";
    case "incentives": return "bg-green-100 text-green-800";
    case "mortgage": return "bg-orange-100 text-orange-800";
    case "pricing": return "bg-purple-100 text-purple-800";
    case "blog": return "bg-gray-100 text-gray-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

const getSourceColor = (source: string) => {
  switch (source) {
    case "landing": return "#3b82f6";
    case "incentives": return "#10b981";
    case "mortgage": return "#f59e0b";
    case "pricing": return "#8b5cf6";
    case "blog": return "#6b7280";
    default: return "#6b7280";
  }
};

const formatSourceLabel = (source: string) => {
  switch (source) {
    case "landing": return "Landing Page";
    case "incentives": return "Incentives";
    case "mortgage": return "Mortgage Calculator";
    case "pricing": return "Pricing";
    case "blog": return "Blog";
    default: return source;
  }
};

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [isCreateBlogOpen, setIsCreateBlogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Blog form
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
  const { data: webinarSignups = [], isLoading: webinarLoading } = useQuery<WebinarSignup[]>({
    queryKey: ["/api/webinar"],
  });

  // Fetch blogs
  const { data: blogs = [], isLoading: blogsLoading } = useQuery<Blog[]>({
    queryKey: ["/api/blogs"],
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

  // Analytics calculations
  const analyticsData = useMemo(() => {
    // Lead source distribution
    const sourceData = leads.reduce((acc, lead) => {
      acc[lead.source] = (acc[lead.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const leadSourceChart = Object.entries(sourceData).map(([source, count]) => ({
      name: formatSourceLabel(source),
      value: count,
      color: getSourceColor(source)
    }));

    // Monthly lead trends (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().slice(0, 7);
      const monthLeads = leads.filter(lead => 
        lead.created_at && lead.created_at.toString().startsWith(monthKey)
      );
      monthlyData.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        leads: monthLeads.length,
        webinars: webinarSignups.filter(signup => 
          signup.created_at && signup.created_at.toString().startsWith(monthKey)
        ).length
      });
    }

    // Conversion metrics
    const webinarOptins = leads.filter(lead => lead.webinar_optin).length;
    const conversionRate = leads.length > 0 ? (webinarOptins / leads.length) * 100 : 0;

    // Blog engagement
    const publishedBlogs = blogs.filter(blog => blog.published).length;
    const draftBlogs = blogs.length - publishedBlogs;

    return {
      leadSourceChart,
      monthlyData,
      conversionRate,
      publishedBlogs,
      draftBlogs,
      totalEngagement: leads.length + webinarSignups.length
    };
  }, [leads, webinarSignups, blogs]);

  // Filter leads based on search and source
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm);
    
    const matchesSource = sourceFilter === "all" || lead.source === sourceFilter;
    
    return matchesSearch && matchesSource;
  });

  // Export leads to CSV
  const exportLeads = () => {
    const csvContent = [
      "Name,Email,Phone,Source,Webinar Opt-in,Date",
      ...filteredLeads.map(lead => 
        `"${lead.name}","${lead.email}","${lead.phone}","${lead.source}","${lead.webinar_optin ? 'Yes' : 'No'}","${new Date(lead.created_at!).toLocaleDateString()}"`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "leads.csv");
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getSourceBadgeColor = (source: string) => {
    switch (source) {
      case "landing": return "bg-blue-100 text-blue-800";
      case "incentives": return "bg-green-100 text-green-800";
      case "mortgage": return "bg-orange-100 text-orange-800";
      case "pricing": return "bg-purple-100 text-purple-800";
      case "blog": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case "landing": return "#3b82f6";
      case "incentives": return "#10b981";
      case "mortgage": return "#f59e0b";
      case "pricing": return "#8b5cf6";
      case "blog": return "#6b7280";
      default: return "#6b7280";
    }
  };

  const formatSourceLabel = (source: string) => {
    switch (source) {
      case "landing": return "Landing Page";
      case "incentives": return "Incentives";
      case "mortgage": return "Mortgage Calculator";
      case "pricing": return "Pricing";
      case "blog": return "Blog";
      default: return source;
    }
  };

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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">CRM Dashboard</h1>
          <p className="text-slate-600">Real-time analytics and lead management for BC Home Guide</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-white hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-slate-600">Total Leads</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{leads.length}</div>
                  <div className="flex items-center space-x-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">+12% from last month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-slate-600">Webinar Signups</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{webinarSignups.length}</div>
                  <div className="flex items-center space-x-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">+8% this week</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm font-medium text-slate-600">Published Blogs</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{analyticsData.publishedBlogs}</div>
                  <div className="flex items-center space-x-1 mt-2">
                    <Eye className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-blue-600">{analyticsData.draftBlogs} drafts</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <BarChart3 className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium text-slate-600">Conversion Rate</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{analyticsData.conversionRate.toFixed(1)}%</div>
                  <Progress value={analyticsData.conversionRate} className="mt-2" />
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Lead Source Distribution */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-slate-600" />
                <span>Lead Sources</span>
              </CardTitle>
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
                      label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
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
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-slate-600" />
                <span>Monthly Trends</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="leads" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                    <Area type="monotone" dataKey="webinars" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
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
                <Dialog open={isCreateBlogOpen} onOpenChange={setIsCreateBlogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      <PlusCircle className="w-4 h-4 mr-2" />
                      New Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        {editingBlog ? "Edit Blog Post" : "Create New Blog Post"}
                      </DialogTitle>
                    </DialogHeader>
                    <Form {...blogForm}>
                      <form onSubmit={blogForm.handleSubmit(onBlogSubmit)} className="space-y-4">
                        <FormField
                          control={blogForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter blog post title" {...field} />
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
                              <FormLabel>Excerpt (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="Brief description for blog listing" {...field} value={field.value ?? ""} />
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
                              <FormLabel>Featured Image URL (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="https://example.com/image.jpg" {...field} value={field.value ?? ""} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={blogForm.control}
                          name="content"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Content</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Write your blog post content here..."
                                  className="min-h-[200px]"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={blogForm.control}
                          name="published"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">Publish</FormLabel>
                                <div className="text-sm text-slate-500">
                                  Make this blog post visible on the website
                                </div>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value ?? false}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseBlogDialog}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={createBlog.isPending || updateBlog.isPending}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            {editingBlog ? "Update" : "Create"} Post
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
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No blog posts yet</h3>
                    <p className="text-slate-500">Create your first blog post to get started</p>
                  </div>
                ) : (
                  blogs.slice(0, 5).map((blog) => (
                    <div key={blog.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-slate-900 truncate">{blog.title}</h4>
                        <p className="text-sm text-slate-500 truncate">{blog.excerpt || "No excerpt"}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={blog.published ? "default" : "secondary"} className="text-xs">
                            {blog.published ? "Published" : "Draft"}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {blog.created_at ? new Date(blog.created_at).toLocaleDateString() : "-"}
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

          {/* Lead Management Sidebar */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-slate-600" />
                  <span>Recent Leads</span>
                </CardTitle>
                <Button onClick={exportLeads} size="sm" variant="outline">
                  <i className="fas fa-download w-4 h-4 mr-2"></i>
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Filter by source" />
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
                
                <div className="space-y-3">
                  {filteredLeads.length === 0 ? (
                    <div className="text-center py-6 text-slate-500">
                      <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No leads found</p>
                    </div>
                  ) : (
                    filteredLeads.slice(0, 8).map((lead) => (
                      <div key={lead.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-medium text-slate-900 truncate">{lead.name}</h5>
                            <p className="text-xs text-slate-500 truncate">{lead.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge className={getSourceBadgeColor(lead.source)} variant="secondary">
                                {formatSourceLabel(lead.source)}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteLead.mutate(lead.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}