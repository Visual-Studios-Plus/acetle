import { Enquiry } from "@/components/Enquiry";
import { Faq } from "@/components/Faq";
import { HeroHome } from "@/components/HeroHome";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <HeroHome />
      <Work />
      <Enquiry />
      <Services />
      <Faq />
    </>
  );
}
