import { AppSidebar } from '../app-sidebar';
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-96 w-full border rounded-lg overflow-hidden">
        <AppSidebar userRole="student" userName="John Doe" />
        <div className="flex-1 p-4 bg-background">
          <p className="text-muted-foreground">Student sidebar example</p>
        </div>
      </div>
    </SidebarProvider>
  );
}