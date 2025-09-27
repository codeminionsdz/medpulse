import { useState } from "react";
import { Heart, Home, BookOpen, FileText, CreditCard, Settings, LogOut, Shield } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface AppSidebarProps {
  userRole?: "student" | "admin";
  userName?: string;
}

export function AppSidebar({ userRole = "student", userName = "Student" }: AppSidebarProps) {
  const [location] = useLocation();

  const studentMenuItems = [
    { title: "Dashboard", url: "/", icon: Home },
    { title: "Quizzes", url: "/quizzes", icon: BookOpen },
    { title: "Exams", url: "/exams", icon: FileText },
    { title: "Favorites", url: "/favorites", icon: Heart },
    { title: "Subscriptions", url: "/subscriptions", icon: CreditCard },
  ];

  const adminMenuItems = [
    { title: "Dashboard", url: "/admin", icon: Home },
    { title: "Years & Modules", url: "/admin/years", icon: Settings },
    { title: "Quizzes", url: "/admin/quizzes", icon: BookOpen },
    { title: "Exams", url: "/admin/exams", icon: FileText },
    { title: "Subscriptions", url: "/admin/subscriptions", icon: CreditCard },
    { title: "Payments", url: "/admin/payments", icon: Shield },
  ];

  const menuItems = userRole === "admin" ? adminMenuItems : studentMenuItems;

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Shield className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-semibold text-sidebar-foreground">MedPulse</span>
            <span className="text-xs text-muted-foreground">Medical Academy</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild data-active={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
              {userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-medium text-sidebar-foreground">{userName}</span>
            <span className="text-xs text-muted-foreground capitalize">{userRole}</span>
          </div>
          <Button variant="ghost" size="icon" data-testid="button-logout">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}