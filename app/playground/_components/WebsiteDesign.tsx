import React, { useContext, useEffect, useRef, useState } from "react";
import WebPageTool from "./WebPageTool";
import ElementSettingSection from "./ElementSettingSection";
import ImageSettingSection from "./ImageSettingSection";
import { onSaveContext } from "@/context/OnSaveContext";
import axios from "axios";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";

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
  const { onSaveData, setOnSaveData } = useContext(onSaveContext);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { projectId } = useParams();
  const params = useSearchParams();
  const frameId = params.get("frameId");

  // Initialize iframe shell once
  useEffect(() => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    console.log("doc..............", doc);
    if (!doc) return;
    doc.open();
    doc.write(HTML_CODE);
    doc.close();

    let hoverEl: HTMLElement | null = null;
    let selectedEl: HTMLElement | null = null;

    const handleMouseOver = (e: MouseEvent) => {
      if (selectedEl) return;
      const target = e.target as HTMLElement;
      if (hoverEl && hoverEl !== target) {
        hoverEl.style.outline = "";
      }
      hoverEl = target;
      hoverEl.style.outline = "2px dotted blue";
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (selectedEl) return;
      if (hoverEl) {
        hoverEl.style.outline = "";
        hoverEl = null;
      }
    };

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const target = e.target as HTMLElement;

      if (selectedEl && selectedEl !== target) {
        selectedEl.style.outline = "";
        selectedEl.removeAttribute("contenteditable");
      }

      selectedEl = target;
      selectedEl.style.outline = "2px solid red";
      selectedEl.setAttribute("contenteditable", "true");
      selectedEl.focus();
      setSelectedElement(selectedEl);
      console.log("Selected element:", selectedEl);
    };

    const handleBlur = () => {
      if (selectedEl) {
        console.log("Final edited element:", selectedEl.outerHTML);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedEl) {
        selectedEl.blur();
        selectedEl.removeAttribute("contenteditable");
        selectedEl.removeEventListener("blur", handleBlur);
        selectedEl = null;
      }
    };

    doc.body?.addEventListener("mouseover", handleMouseOver);
    doc.body?.addEventListener("mouseout", handleMouseOut);
    doc.body?.addEventListener("click", handleClick);
    doc?.addEventListener("keydown", handleKeyDown);

    // Cleanup on unmount
    return () => {
      doc.body?.removeEventListener("mouseover", handleMouseOver);
      doc.body?.removeEventListener("mouseout", handleMouseOut);
      doc.body?.removeEventListener("click", handleClick);
      doc?.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Update body only when code changes
  useEffect(() => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    const root = doc.getElementById("root");
    if (!root) return;
    root.innerHTML =
      generatedCode
        .replaceAll("<!DOCTYPE html>", "")
        .replaceAll("<html>", "")
        .replaceAll("</html>", "") ?? "";
  }, [generatedCode]);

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
            true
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
          error
        );
      }
    }
  };

  return (
    <div className="flex w-full">
      <div className="p-5 flex-1  h-[calc(100vh-64px)] flex flex-col justify-center items-center">
        {" "}
        <iframe
          ref={iframeRef}
          className={`${selectedScreenSize == "web" ? "w-full" : "w-130"} h-full overflow-auto no-scrollbar shadow `}
          sandbox="allow-scripts allow-same-origin"
        />
        <WebPageTool
          selectedScreenSize={selectedScreenSize}
          setSelectedScreenSize={(v: string) => setSelectedScreenSize(v)}
          generatedCode={generatedCode}
        />
      </div>
      {/* Setting Section  */}
      {/* <ElementSettingSection
        // @ts-ignore
        selectedEl={selectedElement}
        clearSelection={() => setSelectedElement(null)}
      /> */}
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
