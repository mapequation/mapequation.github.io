import { Link as CkLink } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { LuArrowUpRight } from "react-icons/lu";
import { type AnalyticsProps, trackEvent } from "../analytics";

type PythonDocsLinkProps = {
  children: ReactNode;
  contentId: string;
  fontSize?: string;
  href: string;
  siteArea: AnalyticsProps["site_area"];
};

// A tracked link from a site page into the Python documentation, so each
// placement shows up as its own outbound click.
export function PythonDocsLink({
  children,
  contentId,
  fontSize,
  href,
  siteArea,
}: PythonDocsLinkProps) {
  return (
    <CkLink
      href={href}
      target="_blank"
      rel="noreferrer"
      fontSize={fontSize}
      fontWeight={600}
      onClick={() =>
        trackEvent("outbound_clicked", {
          site_area: siteArea,
          cta_type: "docs",
          content_id: contentId,
          destination: href,
        })
      }
    >
      {children} <LuArrowUpRight />
    </CkLink>
  );
}
