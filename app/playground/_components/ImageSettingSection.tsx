import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Crop,
  Expand,
  ImageIcon,
  ImageMinus,
  ImageUpscale,
  Loader2Icon,
} from "lucide-react";
import ImageKit from "imagekit";

import React, { useRef, useState } from "react";

type Props = {
  selectedEl: HTMLImageElement;
};

const transformOptions = [
  {
    label: "Smart Crop",
    value: "smartcrop",
    icon: <Crop />,
    transformation: "fo-auto",
  },
  {
    label: "Dropshadow",
    value: "dropshadow",
    icon: <Expand />,
    transformation: "e-dropshadow",
  },
  {
    label: "Upscalep",
    value: "upscale",
    icon: <ImageUpscale />,
    transformation: "e-upscale",
  },
  {
    label: "BG Remove",
    value: "bgremove",
    icon: <ImageMinus />,
    transformation: "e-bgremove",
  },
];

const imagekit = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
});
function ImageSettingSection({ selectedEl }: Props) {
  const [preview, setPreview] = useState(selectedEl?.src || "");
  const [altText, setAltText] = useState(selectedEl?.alt || "");
  const [activetransforms, setActiveTransforms] = useState<string[]>([]);
  const [width, setWidth] = useState<number>(selectedEl.width || 300);
  const [height, setHeight] = useState<number>(selectedEl.height || 300);
  const [loading, setloading] = useState(false);
  const [borderRadius, setBorderRadius] = useState(
    selectedEl.style.borderRadius || "0px"
  );
  const [selectedImage, setSelectedImage] = useState<File>();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openFileDialog = () => {
    fileInputRef?.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };

      reader.readAsDataURL(file);
    }
  };

  const saveUploadedFile = async () => {
    setloading(true);
    if (selectedImage) {
      const imageRef = await imagekit.upload({
        // @ts-ignore
        file: selectedImage,
        fileName: Date.now() + ".png",
        isPublished: true,
      });
      console.log("imageRef", imageRef);
      // @ts-ignore
      selectedEl.setAttribute("src", imageRef?.url + "?tr=");
      setloading(false);
    }
  };

  //   Toggle transform
  const toggleTransform = (value: string) => {
    setActiveTransforms((prev) =>
      prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]
    );
  };

  const generateAIimage = async () => {
    setloading(true);
    console.log("generateAIimage function called...................");
    const url = `https://ik.imagekit.io/jtkfkmkqia/ik-genimg-prompt-${altText}/${Date.now()}.png?tr=`;
    setPreview(url);
    selectedEl.setAttribute("src", url);
    setloading(false);
  };

  const ApplyTransformation = (trValue: string) => {
    setloading(true);

    if (!preview.includes(trValue)) {
      const url = preview + trValue + ",";
      setPreview(url);
      selectedEl.setAttribute("src", url);
    } else {
      const url = preview.replaceAll(trValue + ",", "");
    }
  };

  return (
    <div className="w-96 shadow p-4 space-y-4">
      <h2 className="flex gap-2 items-center font-bold">
        <ImageIcon /> Image Settings
      </h2>

      {/* Preview (Clickable)  */}
      <div className="flex justify-center">
        <img
          src={preview}
          alt={altText}
          className="max-h-40 object-contain border rounded cursor-pointer hover:opacity-80"
          onClick={openFileDialog}
          onLoad={() => setloading(false)}
        />
      </div>

      {/* Hidden file input  */}

      <div className="">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </div>

      {/* to upload button  */}
      <Button
        type="button"
        variant={"outline"}
        className="w-full"
        onClick={saveUploadedFile}
        disabled={loading}
      >
        {loading && <Loader2Icon className="animate-spin" />}Upload Image
      </Button>

      {/* Alt Text  */}
      <div>
        <label className="text-sm">Prompt</label>
        <Input
          type="text"
          value={altText}
          placeholder="Enter alt text"
          className="mt-1"
          onChange={(e) => setAltText(e.target.value)}
        />
      </div>

      <Button className="w-full" onClick={generateAIimage} disabled={loading}>
        {loading && <Loader2Icon className="animate-spin" />}Generate AI Image
      </Button>

      {/* Transform Button  */}

      <div>
        <label className="text-sm mb-1 block">AI Transform</label>
        <div className="flex gap-2 flex-wrap">
          <TooltipProvider>
            {transformOptions.map((opt) => {
              const applied = activetransforms.includes(opt.value);
              return (
                <Tooltip key={opt.value}>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={
                        preview.includes(opt.transformation)
                          ? "default"
                          : "outline"
                      }
                      className="flex items-center justify-center p-2"
                      onClick={() => ApplyTransformation(opt.transformation)}
                    >
                      {opt.icon}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {opt.label}
                    {applied && "(applied)"}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </div>
      </div>
      {/* Conditional Resize inputs  */}

      {activetransforms.includes("resize") && (
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-sm ">Width</label>
            <Input
              type="number"
              value={width}
              className="mt-1"
              onChange={(e) => setWidth(Number(e.target.value))}
            />
          </div>
          <div className="flex-1">
            <label className="text-sm">Height</label>
            <Input
              type="number"
              className="mt-1"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {/* Border Radius  */}
      <div>
        <label className="font-sm">Border Radius</label>
        <Input
          type="text-sm"
          value={borderRadius}
          onChange={(e) => setBorderRadius(e.target.value)}
          placeholder="e.g 8px or 50%"
          className="mt-1"
        />
      </div>
    </div>
  );
}

export default ImageSettingSection;
