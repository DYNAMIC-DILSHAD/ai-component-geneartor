import { Button } from "@/components/ui/button";
import {
  Code2Icon,
  Download,
  Monitor,
  SquareArrowOutUpRight,
  TabletSmartphone,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import ViewCodeBlock from "./ViewCodeBlock";

const HTML_CODE = `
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
  {code}
</body>
</html>
    `;

function WebPageTool({
  selectedScreenSize,
  setSelectedScreenSize,
  generatedCode,
}: any) {
  const [finalCode, setFinalCode] = useState<string>();

  useEffect(() => {
    const cleanCode = (HTML_CODE.replace("{code}", generatedCode) || "")
      .replaceAll("```html", "")
      .replace("```", "")
      .replace("html", "");
    console.log("cleanCode.......", cleanCode);
    setFinalCode(cleanCode);
  }, [generatedCode]);
  const ViewInNewTab = () => {
    if (!generatedCode) return;
    // console.log("generatedCode.....", finalCode);

    const blob = new Blob([finalCode ?? ""], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    window.open(url, "_blank");
  };

  const downloadCode = () => {
    if (!generatedCode) return;
    const blob = new Blob([finalCode ?? ""], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "index.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex justify-between items-center w-full p-2 shadow rounded-xl">
      <div className="flex gap-2 ">
        <Button
          className={`${selectedScreenSize === "web" ? "border border-primary cursor-pointer" : null}`}
          variant={"ghost"}
          onClick={() => {
            setSelectedScreenSize("web");
          }}
        >
          <Monitor />
        </Button>

        <Button
          className={`${selectedScreenSize == "mobile" ? "border border-primary cursor-pointer" : null}`}
          variant={"ghost"}
          onClick={() => {
            setSelectedScreenSize("mobile");
          }}
        >
          <TabletSmartphone />
        </Button>
      </div>
      <div className="flex gap-2">
        <Button
          variant={"outline"}
          onClick={() => ViewInNewTab()}
          className="cursor-pointer"
        >
          View
          <SquareArrowOutUpRight />
        </Button>
        <ViewCodeBlock code={finalCode}>
          <span className="cursor-pointer flex justify-center items-center gap-2 border p-[7px] px-3 rounded-md bg-black text-white text-[14px]">
            View
            <Code2Icon size={18} />
          </span>
        </ViewCodeBlock>

        <Button onClick={downloadCode}>
          Download
          <Download />
        </Button>
      </div>
    </div>
  );
}

export default WebPageTool;
