import site from "../../content/site.json";

export function waLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const waProjectMessage = (project: string) => `Hi, I'd like the price list for ${project}.`;
export const waAreaMessage = (area: string) => `Hi, I'd like to speak to an advisor about off-plan projects in ${area}.`;
export const waDefaultMessage = "Hi, I'd like help shortlisting off-plan projects in Dubai.";
