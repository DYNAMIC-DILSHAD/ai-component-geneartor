"use client";
import { Button } from "@/components/ui/button";
import { SignInButton, useUser } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const menuOptions = [
  { name: "Home", link: "/" },
  { name: "Pricing", link: "//pricing" },
  { name: "Contact", link: "/contact-us" },
];

function Header() {
  const { user } = useUser();
  return (
    <div className="flex justify-between items-center p-4 shadow">
      {/* Logo */}
      <div className="flex gap-2 items-center">
        <Image src={"/logo.svg"} alt="logo" width={35} height={35} />
        <h2 className="font-bold text-xl">AI Component Generator</h2>
      </div>

      {/* Menu Option */}

      {/* <div className="flex gap-2">
        {menuOptions.map((menu, index) => (
          <Button variant={"ghost"} key={index}>
            {menu.name}
          </Button>
        ))}
      </div> */}

      {/* Get Started Buttom */}

      <div className="">
        {!user ? (
          <SignInButton mode="modal" forceRedirectUrl={"/workspace"}>
            <Button className=" cursor-pointer">
              Get Started <ArrowRight />
            </Button>
          </SignInButton>
        ) : (
          <Link href={"/workspace"}>
            <Button className=" cursor-pointer">
              Get Started
              <ArrowRight />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default Header;
