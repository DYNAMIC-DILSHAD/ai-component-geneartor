import React, { useContext, useEffect, useRef, useState } from "react";
import WebPageTool from "./WebPageTool";
import ElementSettingSection from "./ElementSettingSection";
import ImageSettingSection from "./ImageSettingSection";
import { onSaveContext } from "@/context/OnSaveContext";
import axios from "axios";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useIframeEditor } from "@/hooks/useIframeEditor";

type Props = {
  generatedCode: string;
};

export const HTML_CODE = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Website Builder - "Modern React + Flowbite Template"</title>
  <title>AI Website Builder</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Flowbite CSS -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css"></script>

  <!-- Font Awesome / Lucide -->
  <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.js"></script>

  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <!-- AOS -->
  <link rel="stylesheet" href="https://unpkg.com/aos@2.3.4/dist/aos.css" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>

  <!-- GSAP -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

  <!-- Lottie -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.11.0/lottie.min.js"></script>

  <!-- Swiper -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.js"></script>

  <!-- Tippy.js -->
  <script src="https://unpkg.com/@popperjs/core@2/dist/umd/popper.min.js"></script>
  <script src="https://unpkg.com/tippy.js@6/dist/tippy-bundle.umd.js"></script>
  <script src="https://unpkg.com/tippy.js/dist/tippy.css"></script>

  <body id="root">
</body>
</html>
    `;

function WebsiteDesign({ generatedCode }: Props) {
  const [selectedScreenSize, setSelectedScreenSize] = useState("web");
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCodeReady, setIsCodeReady] = useState(false);

  const { onSaveData, setOnSaveData } = useContext(onSaveContext);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { projectId } = useParams();
  const params = useSearchParams();
  const frameId = params.get("frameId");

  // Use the custom hook for iframe editing functionality
  useIframeEditor({
    iframeRef,
    isEditMode,
    onElementSelect: setSelectedElement,
  });

  // Check if code is ready - detect when streaming is complete
  useEffect(() => {
    if (generatedCode && generatedCode.trim().length > 0) {
      setIsCodeReady(true);
    } else {
      setIsCodeReady(false);
    }
  }, [generatedCode]);

  // Initialize iframe shell once
  useEffect(() => {
    if (!iframeRef.current || !isCodeReady) return;
    const doc = iframeRef.current.contentDocument;
    console.log("doc..............", doc);
    if (!doc) return;
    doc.open();
    doc.write(HTML_CODE);
    doc.close();
  }, [isCodeReady, generatedCode]);

  // Update body only when code changes
  useEffect(() => {
    if (!iframeRef.current || !isCodeReady) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    const root = doc.getElementById("root");
    if (!root) return;
    root.innerHTML =
      generatedCode
        .replaceAll("<!DOCTYPE html>", "")
        .replaceAll("<html>", "")
        .replaceAll("</html>", "") ?? "";
  }, [generatedCode, isCodeReady]);

  useEffect(() => {
    onSaveData && saveUpdatedCode();
  }, [onSaveData]);

  const saveUpdatedCode = async () => {
    if (iframeRef.current) {
      try {
        const iframeDoc =
          iframeRef.current.contentDocument ||
          iframeRef.current.contentWindow?.document;
        if (iframeDoc) {
          const cloneDoc = iframeDoc.documentElement.cloneNode(
            true,
          ) as HTMLElement;
          // Remove ALL outlines
          const AllEles = cloneDoc.querySelectorAll<HTMLElement>("*");
          AllEles.forEach((el) => {
            el.style.outline = "";
            el.style.cursor = "";
          });

          const html = cloneDoc.outerHTML;
          console.log("HTML to save", html);

          const saveDesignCode = await axios.put("/api/frames", {
            designCode: html,
            frameId: frameId,
            projectId: projectId,
          });
          console.log("saveDesignCode.....", saveDesignCode.data);
          toast.success("Updated Code Saved");
        }
      } catch (error) {
        console.error(
          "Something went wrong during saving the updated code",
          error,
        );
      }
    }
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
    if (isEditMode) {
      // Exiting edit mode - clear selection
      setSelectedElement(null);
    }
  };

  return (
    <div className="flex w-full">
      <div className="p-5 flex-1 h-[calc(100vh-64px)] flex flex-col justify-center items-center">
        {/* Edit Code Button - Only show when code is ready */}
        {isCodeReady && (
          <button
            onClick={toggleEditMode}
            className={`mb-4 px-4 py-2 rounded ${
              isEditMode
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            {isEditMode ? "Exit Edit Mode" : "Edit Mode"}
          </button>
        )}

        {isCodeReady ? (
          <iframe
            ref={iframeRef}
            className={`${selectedScreenSize == "web" ? "w-full" : "w-130"} h-full overflow-auto no-scrollbar shadow ${
              isEditMode ? "cursor-pointer" : ""
            }`}
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 space-y-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            <p className="text-gray-600 text-sm">Generating your design...</p>
          </div>
        )}

        {isCodeReady && (
          <WebPageTool
            selectedScreenSize={selectedScreenSize}
            setSelectedScreenSize={(v: string) => setSelectedScreenSize(v)}
            generatedCode={generatedCode}
          />
        )}
      </div>
      {/* Setting Section */}
      {selectedElement?.tagName == "IMG" ? (
        // @ts-ignore
        <ImageSettingSection selectedEl={selectedElement} />
      ) : selectedElement ? (
        <ElementSettingSection
          // @ts-ignore
          selectedEl={selectedElement}
          clearSelection={() => setSelectedElement(null)}
        />
      ) : null}
    </div>
  );
}

export default WebsiteDesign;
