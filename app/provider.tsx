"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import { UserDetailsContext } from "@/context/UserDetailContext";
import { onSaveContext } from "../context/OnSaveContext";

function Provider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [userDetails, setUserDetails] = useState<any>(null);
  const [onSaveData, setOnSaveData] = useState<any>(null);
  const { user } = useUser();

  useEffect(() => {
    user && CreateNewUser();
  }, [user]);

  const CreateNewUser = async () => {
    // API call to create new user
    const result = await axios.post("/api/users", {});
    setUserDetails(result.data.user);
    console.log(result.data);
  };
  return (
    <div>
      <UserDetailsContext.Provider value={{ userDetails, setUserDetails }}>
        <onSaveContext.Provider value={{ onSaveData, setOnSaveData }}>
          {children}
        </onSaveContext.Provider>
      </UserDetailsContext.Provider>
    </div>
  );
}

export default Provider;
