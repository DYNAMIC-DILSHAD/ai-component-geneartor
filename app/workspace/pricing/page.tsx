import React from "react";
import { PricingTable } from "@clerk/nextjs";

function Pricing() {
  return (
    <div className="w-full max-w-5xl flex flex-col items-center justify-center gap-3 h-[calc(100%-64px)] m-auto">
      {" "}
      <h2 className="text-3xl font-bold">Pricing</h2>
      <PricingTable />
    </div>
  );
}

export default Pricing;
