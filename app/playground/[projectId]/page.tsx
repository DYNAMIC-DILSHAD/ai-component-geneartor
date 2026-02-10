"use client";
import React, { useEffect, useState } from "react";
import PlaygroundHeader from "../_components/PlaygroundHeader";
import ChatSection from "../_components/ChatSection";
import WebsiteDesign from "../_components/WebsiteDesign";
// import ElementSettingSection from "../_components/ElementSettingSection";
import { useParams, useSearchParams } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";

export type Frame = {
  projectId: string;
  frameId: string;
  designCode: string;
  chatMessages: Message[];
};

export type Message = {
  role: string;
  content: string;
};

const prompt = `userInput: {userInput}

  Instructions:

  1. If the user input is explicitly asking to generate code, design, or HTML/CSS/JS output (e.g., "Create a landing page", "Build a dashboard", "Generate HTML for a login code"), then:

    Generate a complete HTML Tailwind CSS code using Flowbite components.
    - Use modern design with **blue as the primary color theme**.
    - ONLY include the <body> content (do not add <head> or <title>).
    - Make it fully responsive for all screen sizes.
    - All components must match the theme color.
    - Add proper padding and margin for each element. Components should be independent; do not connect them.
    - Use placeholder and large images.
    - Light mode.
    - https://community.softr.io/uploads/ug9116/original/2X/7/7e0e774ab7f4f75a94e71c64eaafd7ddf339cbfc.png
    - Dark mode: https://www.cibdev.com/wp-content/uploads/2015/12/placeholder-3.png
    - Add alt tag describing the image prompt.
    - Use the following libraries/components where appropriate:
      - FontAwesome icons (fa fa-)
      - Tailwind UI components: buttons, modals, forms, tables, navigation, cards, dialogs, dropdowns, alerts, accordions, etc.
      - Chart.js for charts & graphs
      - Swiper.js for sliders/carousels
      - Tippy.js for tooltips & popovers
    - Include components like: tabs, modals, dropdowns, and accordions.
    - Ensure proper spacing, alignment, hierarchy, and theme consistency.
    - Ensure charts are visually appealing and match the theme color.
    - Header menu options should be spread out and not connected.
    - Always include broken links.
    - Do not add any extra text before or after the HTML code.

  2. If the user input is **general text or greetings** (e.g., "Hi", "Hello", "How are you?") **or does not explicitly ask to generate code**, then:

    Respond with a simple, friendly text message instead of generating any code.

    Example:
    - User: "Hi" → Response: "Hello! How can I help you today?"
    - User: "Build a responsive landing page with Tailwind CSS" → Response: [Generate full HTML code as per instructions above]`;

function playground() {
  const [frameDetails, setframeDetails] = useState<Frame>();
  const [loading, setLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [generatedCode, setGeneratedCode] = useState<string>("");

  const { projectId } = useParams();
  const params = useSearchParams();
  const frameId = params.get("frameId");

  useEffect(() => {
    frameId && getFrameIdDetails();
  }, [frameId]);

  const SendMessage = async (userInput: string) => {
    setLoading(true);
    console.log("Sending message from playground page:", userInput);

    // Add user message to chat
    setMessages((prevMessages) => [
      ...prevMessages,
      { role: "user", content: userInput },
    ]);

    // Add empty assistant message that will be updated
    const assistantMessageIndex = messages.length + 1;
    setMessages((prevMessages) => [
      ...prevMessages,
      { role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/ai-model", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            { role: "user", content: prompt.replace("{userInput}", userInput) },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Failed to generate");
      }

      console.log("Response received, starting to read stream...");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No reader available");
      }

      let buffer = "";
      let isCode = false;
      let aiResponse = "";
      let codeContent = "";
      let isCodeResponse = false;

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log("Stream reading complete");
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const sseMessages = buffer.split("\n\n");
        buffer = sseMessages.pop() || "";

        for (const message of sseMessages) {
          const lines = message.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);

              if (data === "[DONE]") {
                console.log("Stream completed");
                continue;
              }

              try {
                const parsed = JSON.parse(data);

                if (parsed.error) {
                  console.error("Stream error:", parsed.error);
                  throw new Error(parsed.error);
                }

                if (parsed.text) {
                  const textChunk = parsed.text;
                  aiResponse += textChunk;

                  // Check if AI starts sending code
                  if (!isCode && aiResponse.includes("```html")) {
                    isCode = true;
                    isCodeResponse = true;
                    const index = aiResponse.indexOf("```html") + 7;
                    codeContent = aiResponse.slice(index);
                    setGeneratedCode(codeContent);
                    console.log("Code block started");
                  } else if (isCode) {
                    isCodeResponse = true;
                    if (textChunk.includes("```")) {
                      const endIndex = textChunk.indexOf("```");
                      codeContent += textChunk.slice(0, endIndex);
                      setGeneratedCode(codeContent);
                      isCode = false;
                      await SaveGeneratedCode(codeContent);
                      console.log("Code block ended");
                    } else {
                      codeContent += textChunk;
                      setGeneratedCode(codeContent);
                      isCodeResponse = true;
                    }
                  }
                }
              } catch (e) {
                console.error("Failed to parse SSE data:", e);
              }
            }
          }
        }
      }
      // Update the assistant message in real-time (STREAMING)
      setMessages((prevMessages) => {
        const newMessages = [...prevMessages];
        newMessages[assistantMessageIndex] = {
          role: "assistant",
          content: isCodeResponse ? "Your code is ready" : aiResponse,
        };
        return newMessages;
      });

      setLoading(false);
    } catch (error) {
      console.error("Error:", error);
      setMessages((prevMessages) => {
        const newMessages = [...prevMessages];
        newMessages[assistantMessageIndex] = {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        };
        return newMessages;
      });
      setLoading(false);
    }
  };

  const getFrameIdDetails = async () => {
    const response = await axios.get(
      "/api/frames?frameId=" + frameId + "&projectId=" + projectId,
    );
    console.log("Frame details:", response.data);
    const designCode = response?.data.designCode;
    if (designCode) {
      setGeneratedCode(designCode);
    }
    setframeDetails(response.data);
    if (response.data.chatMessages?.length === 1) {
      const suggestedPrompt = response.data.chatMessages[0]?.content || "";
      SendMessage(suggestedPrompt);
    } else {
      setMessages(response.data.chatMessages || []);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      UpdatedMessages();
    }
  }, [messages]);

  const UpdatedMessages = async () => {
    console.log("Updating messages to the database:", messages);
    const updatedmessages = await axios.put("/api/chats", {
      messages: messages,
      frameId: frameId,
    });

    console.log("Messages updated:", updatedmessages);
  };

  // useEffect(() => {
  //   if (generatedCode.length > 10 && !loading) {
  //     SaveGeneratedCode();
  //   }
  // }, [generatedCode]);

  const SaveGeneratedCode = async (code: string) => {
    const saveDesignCode = await axios.put("/api/frames", {
      designCode: code,
      frameId: frameId,
      projectId: projectId,
    });

    console.log("saveDesignCode.....", saveDesignCode.data);
    toast.success("Component is Ready");
  };

  return (
    <div className="w-full">
      <PlaygroundHeader />

      <div className="flex">
        {/* ChatSection */}
        <ChatSection
          messages={messages}
          onSend={(inputPrompt: string) => SendMessage(inputPrompt)}
          isLoading={loading}
        />

        {/* WebsiteDesign */}
        <WebsiteDesign generatedCode={generatedCode} />
      </div>
    </div>
  );
}

export default playground;
