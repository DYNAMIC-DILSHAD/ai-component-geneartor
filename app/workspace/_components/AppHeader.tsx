import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserButton } from "@clerk/nextjs";
import React from "react";

function AppHeader() {
  return (
    <div className="w-full flex justify-between items-center p-4 shadow-xl">
      <SidebarTrigger />
      <UserButton />
    </div>
  );
}

export default AppHeader;
