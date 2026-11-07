"use client";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { waLink, waDefaultMessage } from "@/lib/whatsapp";
import { WaIcon } from "./WhatsAppButton";

/** Sitewide floating button. Project pages set data-wa-message on <main> to pre-fill per page. */
export default function WhatsAppFloat() {
  const path = usePathname();
  const onProject = path?.startsWith("/projects/");
  const click = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const msg = document.querySelector<HTMLElement>("[data-wa-message]")?.dataset.waMessage;
    if (msg) e.currentTarget.href = waLink(msg);
    track("whatsapp_click", { context: "float", page: path });
  };
  return (
    <a
      href={waLink(waDefaultMessage)}
      onClick={click}
      target="_blank"
      rel="noopener"
      aria-label="Chat with an advisor on WhatsApp"
      className={`fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1F7A4D] text-white shadow-lg hover:bg-[#17633E] ${onProject ? "bottom-24 lg:bottom-6" : "bottom-6"}`}
    >
      <WaIcon className="w-7 h-7" />
    </a>
  );
}
