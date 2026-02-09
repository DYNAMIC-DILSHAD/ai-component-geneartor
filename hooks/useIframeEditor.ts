import { useEffect, useRef } from "react";

interface UseIframeEditorProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  isEditMode: boolean;
  onElementSelect: (element: HTMLElement | null) => void;
}

export const useIframeEditor = ({
  iframeRef,
  isEditMode,
  onElementSelect,
}: UseIframeEditorProps) => {
  const hoverElRef = useRef<HTMLElement | null>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isEditMode || !iframeRef.current) return;

    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    const handleMouseOver = (e: MouseEvent) => {
      if (selectedElRef.current) return;
      const target = e.target as HTMLElement;
      if (hoverElRef.current && hoverElRef.current !== target) {
        hoverElRef.current.style.outline = "";
      }
      hoverElRef.current = target;
      hoverElRef.current.style.outline = "2px dotted blue";
    };

    const handleMouseOut = () => {
      if (selectedElRef.current) return;
      if (hoverElRef.current) {
        hoverElRef.current.style.outline = "";
        hoverElRef.current = null;
      }
    };

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const target = e.target as HTMLElement;

      if (selectedElRef.current && selectedElRef.current !== target) {
        selectedElRef.current.style.outline = "";
        selectedElRef.current.removeAttribute("contenteditable");
      }

      selectedElRef.current = target;
      selectedElRef.current.style.outline = "2px solid red";
      selectedElRef.current.setAttribute("contenteditable", "true");
      selectedElRef.current.focus();
      onElementSelect(selectedElRef.current);
      console.log("Selected element:", selectedElRef.current);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedElRef.current) {
        selectedElRef.current.blur();
        selectedElRef.current.removeAttribute("contenteditable");
        selectedElRef.current.style.outline = "";
        selectedElRef.current = null;
        onElementSelect(null);
      }
    };

    doc.body?.addEventListener("mouseover", handleMouseOver);
    doc.body?.addEventListener("mouseout", handleMouseOut);
    doc.body?.addEventListener("click", handleClick);
    doc?.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      doc.body?.removeEventListener("mouseover", handleMouseOver);
      doc.body?.removeEventListener("mouseout", handleMouseOut);
      doc.body?.removeEventListener("click", handleClick);
      doc?.removeEventListener("keydown", handleKeyDown);

      // Clear any remaining outlines
      if (hoverElRef.current) {
        hoverElRef.current.style.outline = "";
      }
      if (selectedElRef.current) {
        selectedElRef.current.style.outline = "";
        selectedElRef.current.removeAttribute("contenteditable");
      }
    };
  }, [isEditMode, iframeRef, onElementSelect]);
};