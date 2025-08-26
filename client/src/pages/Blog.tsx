import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type Blog } from "@shared/schema";
import { CalendarDays, Clock } from "lucide-react";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type NewsletterData = z.infer<typeof newsletterSchema>;

export default function Blog() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const { toast } = useToast();

  // Fetch blogs from database
  const { data: blogs = [], isLoading: blogsLoading } = useQuery<Blog[]>({
    queryKey: ["/api/blogs"],
  });

  const form = useForm<NewsletterData>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: NewsletterData) => {
    try {
      await apiRequest("POST", "/api/leads", {
        name: "Newsletter Subscriber",
        email: data.email,
        phone: "N/A",
        webinar_optin: false,
        source: "blog",
      });
      setIsSubscribed(true);
      toast({
        title: "Success!",
        description: "You've been subscribed to our newsletter!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to subscribe. Please try again.",
        variant: "destructive",
      });
    }
  };

  const showBlogPost = (blog: Blog) => {
    setSelectedBlog(blog);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const publishedBlogs = blogs.filter(blog => blog.published);
  const featuredBlog = publishedBlogs[0];

  if (selectedBlog) {
    return (
      <div className="py-16 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button 
            onClick={() => setSelectedBlog(null)}
            className="mb-8 bg-trust-blue hover:bg-deep-blue"
          >
            ← Back to Blog
          </Button>
          
          <article className="bg-white rounded-xl shadow-lg overflow-hidden">
            {selectedBlog.image_url && (
              <img
                src={selectedBlog.image_url}
                alt={selectedBlog.title}
                className="w-full h-64 object-cover"
              />
            )}
            <div className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <Badge variant="default" className="bg-trust-blue">
                  {selectedBlog.published ? 'Published' : 'Draft'}
                </Badge>
                <div className="flex items-center text-gray-500 text-sm">
                  <CalendarDays className="w-4 h-4 mr-2" />
                  {formatDate(selectedBlog.created_at)}
                </div>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                {selectedBlog.title}
              </h1>
              
              <div className="prose prose-lg max-w-none">
                {selectedBlog.content.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Expert Real Estate Insights
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay informed with the latest market trends, tips, and strategies for first-time home buyers in BC
          </p>
        </div>

        {/* Featured Post */}
        {featuredBlog && (
          <div className="mb-16">
            <div className="bg-gradient-to-r from-trust-blue to-deep-blue rounded-2xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="p-8 lg:p-12 text-white">
                  <div className="mb-4">
                    <span className="bg-success-green px-3 py-1 rounded-full text-sm font-medium">Featured</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-4">
                    {featuredBlog.title}
                  </h2>
                  <p className="text-blue-100 mb-6" style={{ color: "#000000" }}>
                    {featuredBlog.excerpt || featuredBlog.content.substring(0, 200) + '...'}
                  </p>
                  <button 
                    onClick={() => showBlogPost(featuredBlog)}
                    className="bg-success-green hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center"
                  >
                    Read Full Article <i className="fas fa-arrow-right ml-2"></i>
                  </button>
                </div>
                <div className="hidden lg:block">
                  <img 
                    src={featuredBlog.image_url || "https://images.unsplash.com/photo-1582407947304-fd86f028f716?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"} 
                    alt={featuredBlog.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {blogsLoading ? (
            <div className="col-span-2 text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-trust-blue mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading blogs...</p>
            </div>
          ) : publishedBlogs.length === 0 ? (
            <div className="col-span-2 text-center py-12">
              <p className="text-gray-600">No blog posts available yet.</p>
            </div>
          ) : (
            publishedBlogs.slice(1).map((blog) => (
              <Card key={blog.id} className="hover:shadow-xl transition-shadow cursor-pointer">
                <CardContent className="p-0">
                  {blog.image_url && (
                    <img 
                      src={blog.image_url} 
                      alt={blog.title} 
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="secondary" className="bg-warning-amber text-white">
                        Blog Post
                      </Badge>
                      <div className="flex items-center text-gray-500 text-sm">
                        <Clock className="w-4 h-4 mr-1" />
                        5 min read
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {blog.title}
                    </h3>
                    
                    <p className="text-gray-600 mb-4">
                      {blog.excerpt || blog.content.substring(0, 150) + '...'}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Button 
                        onClick={() => showBlogPost(blog)}
                        variant="ghost"
                        className="text-trust-blue hover:text-deep-blue p-0"
                      >
                        Read More <i className="fas fa-arrow-right ml-2"></i>
                      </Button>
                      <span className="text-gray-500 text-sm">
                        {formatDate(blog.created_at)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Newsletter Signup */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Stay Updated with Market Insights</h2>
            <p className="text-gray-600 mb-6">
              Get our weekly newsletter with the latest BC real estate trends, tips, and opportunities delivered to your inbox.
            </p>
            
            {isSubscribed ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-success-green rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-check text-white text-2xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
                <p className="text-gray-600">You're now subscribed to our newsletter!</p>
              </div>
            ) : (
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  {...form.register("email")}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  className="bg-trust-blue hover:bg-deep-blue  font-semibold py-3 px-6 rounded-lg transition-colors whitespace-nowrap"
                >
                  Subscribe Now
                </Button>
              </form>
            )}
            
            <p className="text-xs text-gray-500 mt-4">Join 2,500+ subscribers. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
