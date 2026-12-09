import type { Metadata } from "next";
import { Enquiry } from "@/components/Enquiry";
import { HeroServices } from "@/components/HeroServices";
import { ServiceDetails } from "@/components/ServiceDetails";

export const metadata: Metadata = {
  title: "Services",
  description: "New websites, redesigns and online shops, planned, written, designed and built for your business.",
};

export default function ServicesPage() {
  return (
    <>
      <HeroServices />
      <ServiceDetails />
      <Enquiry />
    </>
  );
}
