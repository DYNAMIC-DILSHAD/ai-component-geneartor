"use client";
import { Button } from "@/components/ui/button";
import { SignInButton, useAuth } from "@clerk/nextjs";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

import {
  ArrowUp,
  User,
  HomeIcon,
  ImagePlus,
  Keyboard,
  LayoutDashboard,
  Loader2Icon,
} from "lucide-react";
import React, { useContext, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { UserDetailsContext } from "@/context/UserDetailContext";
import { cards, stats } from "@/constants/HeroConstant.js";

const suggestions = [
  {
    label: "Dashboard",
    prompt:
      "Create an analytics dashboard to track customers and revenue data for a SaaS",
    icon: LayoutDashboard,
  },
  {
    label: "SignUp Form",
    prompt:
      "Create a modern sign up form with email/password fields, Google and Github login options, and terms checkbox",
    icon: Keyboard,
  },
  {
    label: "Hero",
    prompt:
      "Create a modern header and centered hero section for a productivity SaaS. Include a badge for feature announcement, a title with a subtle gradient effect, subtitle, CTA, small social proof and an image.",
    icon: HomeIcon,
  },
  {
    label: "User Profile Card",
    prompt:
      "Create a modern user profile card component for a social media website",
    icon: User,
  },
];

function Hero() {
  const [inputPrompt, setInputPrompt] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { userDetails, setUserDetails } = useContext(UserDetailsContext);

  const router = useRouter();

  const { has } = useAuth();

  const hasUnlimitedAccess = has && has({ plan: "unlimited" });

  const createProject = async () => {
    if (!hasUnlimitedAccess && userDetails?.credits! <= 0) {
      router.push("/workspace/pricing");
      toast("You don't have credits, Please upgrade your plan");
      return;
    }
    try {
      setLoading(true);
      const projectId = uuidv4();
      const frameId = generateFrameId();
      const messages = [
        {
          role: "user",
          content: inputPrompt,
        },
      ];

      const response = await axios.post("/api/projects", {
        projectId: projectId,
        frameId: frameId,
        messages: messages,
        credits: userDetails?.credits,
      });

      console.log("Project created:", response.data);
      toast.success("Project created successfully!");
      setLoading(false);

      router.push(`/playground/${projectId}?frameId=${frameId}`);
      setUserDetails((prev: any) => ({
        ...prev,
        credits: prev?.credits! - 1,
      }));
    } catch (error) {
      setLoading(false);
      toast.error("Failed to create project. Please try again.");
      console.error("Error creating project:", error);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center text-center mt-20 px-4">
      {/* Hedaer & description */}
      <h2 className="text-6xl font-bold">
        Generate Beautiful UI at the speed of thought
      </h2>
      <p className="mt-4 text-xl text-gray-500">
        Describe the component you need, and our AI will craft production-ready
        React code styled with Tailwind CSS instantly.{" "}
      </p>

      {/* Input box */}
      <div className="bg-gray-200 w-full max-w-3xl border p-5 mt-16 rounded-2xl ">
        <textarea
          className="w-full h-24 focus:outline-none focus:ring-0 resize-none"
          placeholder="Describe yourmcomponent design"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
        />
        <div className="flex justify-between items-center">
          <Button variant={"ghost"}>
            <ImagePlus />
          </Button>
          <SignInButton mode="modal" forceRedirectUrl={"/workspace"}>
            <Button
              className=" cursor-pointer"
              disabled={!inputPrompt || loading}
              onClick={createProject}
            >
              {loading ? <Loader2Icon className="animate-spin" /> : <ArrowUp />}
            </Button>
          </SignInButton>
        </div>
      </div>

      {/* Suggextion List */}
      <div className="w-full max-w-xl mt-2 flex items-center justify-between">
        {suggestions.map((suggestion, index) => (
          <Button
            className=" cursor-pointer"
            variant={"outline"}
            key={index}
            onClick={() => setInputPrompt(suggestion.prompt)}
          >
            <suggestion.icon />
            {suggestion.label}
          </Button>
        ))}
      </div>

      {/* <!-- Features Section --> */}
      <div className="max-w-6xl mx-auto my-20 px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 space-y-8">
          {cards.map((feature) => (
            <div
              key={feature.id}
              className="bg-gray-100 rounded-2xl p-8 hover:shadow-lg h-full w-full"
            >
              <div
                className={`w-14 h-14 bg-white rounded-xl flex items-center justify-center mb-4`}
              >
                <feature.icon />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-800/70">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-gray-100 hover:shadow-lg h-full w-full rounded-3xl p-12">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.id}>
                <div className="text-5xl font-bold text-gray-800  mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-800 ">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="bg-gray-100 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-800">
            <p>
              © 2024 AI Component Generator. Powered by Advanced AI Technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Hero;

const generateFrameId = () => {
  const num = Math.floor(Math.random() * 10000);
  return num;
};
