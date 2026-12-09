import type { Metadata } from "next";
import { Enquiry } from "@/components/Enquiry";
import { HeroCampaign } from "@/components/HeroCampaign";

export const metadata: Metadata = {
  title: "Get found. Get picked.",
  description: "A clear, fast website that makes choosing you easy.",
};

/** Landing page for ads: one promise, one form. */
export default function GetFoundPage() {
  return (
    <>
      <HeroCampaign />
      <Enquiry />
    </>
  );
}
