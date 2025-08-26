import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const webinarFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  webinar_date: z.string().min(1, "Please select a webinar date"),
});

type WebinarFormData = z.infer<typeof webinarFormSchema>;

interface WebinarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WebinarModal({ isOpen, onClose }: WebinarModalProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<WebinarFormData>({
    resolver: zodResolver(webinarFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      webinar_date: "",
    },
  });

  const onSubmit = async (data: WebinarFormData) => {
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/webinar", data);
      setIsSubmitted(true);
      toast({
        title: "Success!",
        description: "You're registered! We'll send you the Zoom link soon.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register for webinar. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-white border border-gray-200 shadow-2xl">
        <DialogHeader className="pb-4 border-b border-gray-100">
          <DialogTitle className="text-xl font-bold text-gray-900">Join Our Webinar</DialogTitle>
        </DialogHeader>
        
        <div className="pt-4">
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">You're Registered!</h3>
              <p className="text-gray-600">We'll send you the Zoom link 24 hours before the webinar.</p>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-blue-800 font-medium">
                  "How to Buy Your First Home in BC"
                </p>
                <p className="text-blue-600 text-sm mt-1">
                  Monthly webinar covering everything you need to know.
                </p>
              </div>
              
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <Label htmlFor="name" className="text-gray-700 font-medium">Full Name</Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    placeholder="Enter your full name"
                    className="mt-2 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                  {form.formState.errors.name && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    placeholder="Enter your email"
                    className="mt-2 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                  {form.formState.errors.email && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-700 font-medium">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...form.register("phone")}
                    placeholder="Enter your phone number"
                    className="mt-2 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                  {form.formState.errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="webinar_date" className="text-gray-700 font-medium">Select Date</Label>
                  <Select onValueChange={(value) => form.setValue("webinar_date", value)}>
                    <SelectTrigger className="mt-2 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder="Choose a webinar date" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-lg">
                      <SelectItem value="2025-01-08">January 8, 2025 - 7:00 PM PST</SelectItem>
                      <SelectItem value="2025-02-05">February 5, 2025 - 7:00 PM PST</SelectItem>
                      <SelectItem value="2025-03-05">March 5, 2025 - 7:00 PM PST</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.webinar_date && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.webinar_date.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md"
                >
                  {isSubmitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Registering...
                    </>
                  ) : (
                    "Reserve My Spot"
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}