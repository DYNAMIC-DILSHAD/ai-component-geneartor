import { Button } from "@/components/ui/button";
import { onSaveContext } from "@/context/OnSaveContext";
import Image from "next/image";
import Link from "next/link";
import React, { useContext } from "react";

function PlaygroundHeader() {
  const { onSaveData, setOnSaveData } = useContext(onSaveContext);
  return (
    <div className="flex justify-between items-center p-4 shadow h-16">
      <Link href={"/"}>
        <Image src={"/logo.svg"} alt="logo" width={40} height={40} />
      </Link>
      <Button onClick={() => setOnSaveData(Date.now())}>Save</Button>{" "}
    </div>
  );
}

export default PlaygroundHeader;
