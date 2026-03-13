import { ReactNode } from "react";
import Sidebar from "@/components/sidebar";
import ProtectedRoute from "@/components/protectedRoute";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.10),_transparent_20%),linear-gradient(135deg,#0f172a_0%,#1e293b_45%,#334155_100%)]">
        
        {/* Sidebar */}
        <Sidebar />

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>

      </div>
    </ProtectedRoute>
  );
}