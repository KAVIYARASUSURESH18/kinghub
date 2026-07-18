import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppLayout } from "@/components/layout/app-layout";
import { useAuth } from "@/context/auth-context";
import { useUpdateUserProfile, getGetMeQueryKey } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Settings as SettingsIcon, Save } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useRef } from "react";

const profileSchema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  bio: z.string().max(160, { message: "Bio cannot exceed 160 characters." }).optional(),
  profilePhoto: z.string().url({ message: "Must be a valid URL." }).optional().or(z.literal("")),
});

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      bio: "",
      profilePhoto: "",
    },
  });

  // Only init once
  const initialized = useRef(false);
  useEffect(() => {
    if (user && !initialized.current) {
      form.reset({
        fullName: user.fullName || "",
        bio: user.bio || "",
        profilePhoto: user.profilePhoto || "",
      });
      initialized.current = true;
    }
  }, [user, form]);

  const updateMutation = useUpdateUserProfile({
    mutation: {
      onSuccess: () => {
        toast({ title: "Profile updated successfully!" });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        if (user?.username) {
          queryClient.invalidateQueries({ queryKey: ["/api/users", user.username] });
        }
      },
      onError: () => {
        toast({ variant: "destructive", title: "Update failed", description: "Could not save your changes." });
      }
    }
  });

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    if (!user) return;
    updateMutation.mutate({ 
      username: user.username,
      data: {
        fullName: values.fullName,
        bio: values.bio,
        profilePhoto: values.profilePhoto,
      }
    });
  };

  const photoUrl = form.watch("profilePhoto");

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-primary" /> Settings
          </h1>
          <p className="text-muted-foreground">Manage your account and profile preferences.</p>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 border-white/10 mb-8">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">Edit Profile</h2>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="shrink-0 flex flex-col items-center gap-2">
                  <Avatar className="h-24 w-24 border-2 border-primary/30">
                    <AvatarImage src={photoUrl || user?.profilePhoto || undefined} className="object-cover" />
                    <AvatarFallback className="bg-primary/20 text-primary text-xl">{user?.fullName?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">Preview</span>
                </div>
                
                <div className="flex-1 space-y-4 w-full">
                  <FormField
                    control={form.control}
                    name="profilePhoto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/80">Avatar URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/avatar.jpg" 
                            className="bg-black/20 border-white/10 text-white focus-visible:ring-primary" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>Leave blank to use initials.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">Full Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="John Doe" 
                        className="bg-black/20 border-white/10 text-white focus-visible:ring-primary" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-white/60">Username (Non-editable)</label>
                  <Input disabled value={`@${user?.username || ''}`} className="bg-white/5 border-white/5 text-white/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-white/60">Email (Non-editable)</label>
                  <Input disabled value={user?.email || ''} className="bg-white/5 border-white/5 text-white/50" />
                </div>
              </div>

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">Bio</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell the kingdom about yourself..." 
                        className="bg-black/20 border-white/10 text-white focus-visible:ring-primary min-h-[100px] resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>Max 160 characters.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 border-t border-white/10 flex justify-end">
                <Button 
                  type="submit" 
                  className="bg-primary text-white hover:bg-primary/90 shadow-[0_0_15px_rgba(108,99,255,0.3)]"
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Abstract shapes for visual interest */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none -z-10 -mr-20 -mt-20"></div>
      </div>
    </AppLayout>
  );
}
