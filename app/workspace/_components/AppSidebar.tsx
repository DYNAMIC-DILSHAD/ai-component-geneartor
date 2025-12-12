"use client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { UserDetailsContext } from "@/context/UserDetailContext";
import { useAuth, UserButton } from "@clerk/nextjs";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useContext, useEffect, useState } from "react";

function AppSidebar() {
  const [projectList, setProjectList] = useState([]);
  const { userDetails, setUserDetails } = useContext(UserDetailsContext);
  const [loading, setLoading] = useState(false);
  const { has } = useAuth();

  useEffect(() => {
    GetProjectList();
  }, []);
  console.log("userDetails.............", userDetails);
  const hasUnlimitedAccess = has && has({ plan: "unlimited" });

  const GetProjectList = async () => {
    setLoading(true);
    const result = await axios.get("/api/get-all-projects");
    console.log("Get All Projects", result.data);
    setProjectList(result.data.results);
    setLoading(false);
  };

  console.log("projectList", projectList);
  return (
    <Sidebar>
      <SidebarHeader className="p-5">
        <Link href={"/"}>
          <div className="flex gap-2 items-center">
            <Image src={"/logo.svg"} alt="logo" width={35} height={35} />
            <h2 className="text-xl font-bold">AI Website Builder</h2>
          </div>
        </Link>
        <Link href={"/workspace"} className="mt-4 w-full">
          <Button className="w-full cursor-pointer">+ Add New Project</Button>
        </Link>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupLabel className="font-bold text-lg">
            Projects
          </SidebarGroupLabel>
          {!loading && projectList.length == 0 && (
            <h2 className="px-2 text-sm text-gray-500">No Projects Found</h2>
          )}

          <div>
            {!loading && projectList.length > 0
              ? projectList.map((project: any, index) => (
                  <Link
                    href={`/playground/${project.projectId}?frameId=${project.frameId}`}
                    key={index}
                    className="my-2 hover:bg-secondary p-2 rounded-lg cursor-pointer"
                  >
                    <h2 className="line-clamp-1">
                      {project?.chats[0]?.chatMessage[0]?.content}
                    </h2>
                  </Link>
                ))
              : [1, 2, 3, 4, 5].map((_, index) => (
                  <Skeleton
                    key={index}
                    className="w-full h-5 rounded-lg mt-2"
                  />
                ))}
          </div>
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>

      <SidebarFooter className="p-2">
        {!hasUnlimitedAccess && (
          <div className="flex flex-col gap-3 border rounded-xl bg-secondary p-3">
            <h2 className="flex justify-between items-center">
              Remaining Credits
              <span className="font-black">{userDetails?.credits}</span>
            </h2>
            <Progress value={(userDetails?.credits / 2) * 100} />
            <Link href={"/workspace/pricing"} className="w-full">
              <Button className="w-full cursor-pointer">
                Upgrade to Unlimited{" "}
              </Button>
            </Link>
          </div>
        )}
        <div className="flex items-center gap-2">
          <UserButton />
          <Button className="cursor-pointer" variant={"ghost"}>
            Settings
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
