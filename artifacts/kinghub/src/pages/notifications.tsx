import { AppLayout } from "@/components/layout/app-layout";
import { useGetNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, getGetNotificationsQueryKey, NotificationType } from "@workspace/api-client-react";
import { Bell, Heart, MessageCircle, UserPlus, BookOpen, Bot, Check, CheckCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Notifications() {
  const { data: notifications, isLoading } = useGetNotifications();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const markReadMutation = useMarkNotificationRead({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] }); // update badge
      }
    }
  });

  const markAllReadMutation = useMarkAllNotificationsRead({
    mutation: {
      onSuccess: () => {
        toast({ title: "All notifications marked as read" });
        queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] }); // update badge
      }
    }
  });

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate({ id });
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.like:
        return <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />;
      case NotificationType.comment:
        return <MessageCircle className="h-4 w-4 text-blue-500" />;
      case NotificationType.follow:
        return <UserPlus className="h-4 w-4 text-purple-500" />;
      case NotificationType.course_update:
        return <BookOpen className="h-4 w-4 text-emerald-500" />;
      case NotificationType.new_message:
        return <Bot className="h-4 w-4 text-primary" />;
      default:
        return <Bell className="h-4 w-4 text-white/50" />;
    }
  };

  const hasUnread = notifications?.some(n => !n.isRead);

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
              <Bell className="h-8 w-8 text-primary" /> Notifications
            </h1>
            <p className="text-muted-foreground">Stay updated on what's happening.</p>
          </div>
          {hasUnread && (
            <Button 
              variant="outline" 
              className="border-white/10 text-white/70 hover:text-white"
              onClick={() => markAllReadMutation.mutate(undefined)}
              disabled={markAllReadMutation.isPending}
            >
              <CheckCircle2 className="h-4 w-4 mr-2 text-primary" /> Mark all as read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : !notifications || notifications.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
              <Bell className="h-8 w-8 text-white/40" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">You're all caught up</h3>
            <p className="text-muted-foreground">No new notifications at this time.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`glass-card p-4 rounded-xl border flex gap-4 transition-colors ${
                  notification.isRead ? 'border-white/5 opacity-70' : 'border-primary/30 bg-primary/5'
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-12 w-12 border border-white/10">
                    <AvatarImage src={notification.actorPhoto || undefined} />
                    <AvatarFallback className="bg-black/40">{notification.actorUsername?.charAt(0) || 'K'}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-background border border-white/10 flex items-center justify-center">
                    {getIcon(notification.type)}
                  </div>
                </div>
                
                <div className="flex-1 pt-1">
                  <p className="text-white/90 text-sm leading-snug mb-1">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                  </p>
                </div>
                
                {!notification.isRead && (
                  <div className="shrink-0 flex items-center">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/20 rounded-full"
                      onClick={() => handleMarkRead(notification.id)}
                      title="Mark as read"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
