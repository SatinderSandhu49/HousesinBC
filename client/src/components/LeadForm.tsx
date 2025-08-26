import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import HomeBuyingGuidePdf from "@/assets/HomeBuyingGuide.pdf";

const leadFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  webinar_optin: z.boolean().default(false),
  source: z.string(),
});

type LeadFormData = z.infer<typeof leadFormSchema>;

interface LeadFormProps {
  source: string;
  onSuccess?: () => void;
  className?: string;
}

export default function LeadForm({
  source,
  onSuccess,
  className,
}: LeadFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      webinar_optin: false,
      source,
    },
  });

  const downloadPDF = () => {
    const link = document.createElement('a');
    link.href = HomeBuyingGuidePdf;
    link.download = 'BC-First-Time-Home-Buyers-Guide-2025.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/leads", data);
      setIsSubmitted(true);
      
      // Trigger PDF download for landing page forms
      if (source === "landing") {
        downloadPDF();
      }
      
      toast({
        title: "Success!",
        description: source === "landing" 
          ? "Your free guide is downloading now! Check your downloads folder."
          : "Your information has been submitted successfully.",
      });
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit your information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="w-16 h-16 bg-success-green rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-check text-white text-2xl"></i>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
        <p className="text-gray-600">
          {source === "landing" 
            ? "Your free BC Home Buyers Guide is downloading now! Check your downloads folder."
            : "Your information has been submitted successfully."}
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Get Your Free Guide Now
        </h3>
        <p className="text-gray-600">
          Join thousands of successful first-time home buyers
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            {...form.register("name")}
            placeholder="Enter your full name"
            className="mt-2"
          />
          {form.formState.errors.name && (
            <p className="text-red-500 text-sm mt-1">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            {...form.register("email")}
            placeholder="Enter your email address"
            className="mt-2"
          />
          {form.formState.errors.email && (
            <p className="text-red-500 text-sm mt-1">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            type="tel"
            {...form.register("phone")}
            placeholder="Enter your phone number"
            className="mt-2"
          />
          {form.formState.errors.phone && (
            <p className="text-red-500 text-sm mt-1">
              {form.formState.errors.phone.message}
            </p>
          )}
        </div>

        <div className="flex items-start space-x-3">
          <Checkbox
            id="webinar-optin"
            {...form.register("webinar_optin")}
            className="mt-1"
          />
          <Label htmlFor="webinar-optin" className="text-sm text-gray-700">
            Join our monthly webinar: "How to Buy Your First Home in BC"
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full   hover:bg-green-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors transform hover:scale-105"
        >
          {isSubmitting ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Submitting...
            </>
          ) : (
            <>
              <i className="fas fa-download mr-2"></i>
              Get Your Free Guide Now
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          By submitting this form, you agree to receive emails with market
          updates and helpful tips. Unsubscribe anytime.
        </p>
      </form>
    </div>
  );
}
