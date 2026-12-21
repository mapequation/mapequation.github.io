import {
  Box,
  Container,
  Drawer,
  Flex,
  Heading,
  HoverCard,
  HStack,
  IconButton,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useRouter } from "next/router";
import {
  useState,
  type FC,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { trackEvent, type AnalyticsProps } from "../analytics";
import Logo from "../components/Logo";
import { INFOMAP_PYTHON_DOCS_URL, INFOMAP_R_DOCS_URL } from "../docsUrls";

interface NavItem {
  id: string;
  label: string;
  href: string;
  isInfomap?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { id: "infomap", label: "Infomap", href: "/infomap", isInfomap: true },
  { id: "apps", label: "Apps & Notebooks", href: "/apps" },
  //{ id: "tutorial", label: "Tutorial", href: "/demo" },
  { id: "publications", label: "Publications", href: "/publications" },
  { id: "about", label: "About", href: "/about" },
];

const BRAND_ACTIVE = "brand.solid";
const PAGE_BG = "#f5f2f0";
const PAPER_TEXTURE =
  "url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAACHUlEQVQ4T1XUCW5bMQwEUMn7cv8btmnqxLGT1vui4AkY4EeA8BeRwyGHVN38+d3G43GxW2tlMpmU2+1Wns9nWSwW5Xg8ltFoVB6PR7FWq1V/v1wuZTqdltls1r/v93v3qW+vLy1G1+u1gzLMYhgnjvZ6vS6Hw6HUWrv9fD7v7+fzudTPj/eG0XK57GzCCojNUUBngDgBAczndDr1ZzKsUpamH2EACDPgngCkLTA2QNjLRABPDPs+fO2b6Fg4BAbAO+dhPdVIWRCwwkpQAe263bw2yD7ChKOoDLEG4Okc6wTzz3vE6gx375sWhTgC4ugQOyuMvLNlk/SjtjLIrn7ttl2U1ISBVKXGEVuLje+0SECdC4hEb5v/n7sG3QdQikVJQAHkpCypl7P0J3AYylH/vvxqXoYNnTZK6tgKZqUTiJgSCGr3ftxv37ooqQkj32mXGEZ5QMoS4aJ6MuwqY+iHFBgDV2DGomKvwaUWgdIBAgjGtquc0UsPpiUAAx32oToBTHAEYhO1e8qZW3XS5EN1h+OFReo4nJxhRn30oqzotnQsABikPhFEwPRr1I5P/bf/6KOXuY2a6UdMpJoejBjqlbbiw74LShSFV3SgDqWAqUC5NHIGMO2k3rLzD/s+KQAZOJBiqOfSjVPEyiWQWvNxraU7+qRgl5+ZDE8tkbFMegDCVpAMxI/bRsqYOcwtDAjzlCA3cxpZTaN67k4kvgH79HB6cJuWywAAAABJRU5ErkJggg==')";

function topSection(pathname: string): string {
  if (pathname === "/" || pathname === "") return "home";
  if (pathname.startsWith("/infomap")) return "infomap";
  if (pathname.startsWith("/apps")) return "apps";
  //if (pathname.startsWith("/demo")) return "tutorial";
  if (pathname.startsWith("/publications")) return "publications";
  if (pathname.startsWith("/about")) return "about";
  return "";
}

const navLinkStyles = (active: boolean) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  px: 3,
  py: 2,
  borderRadius: "md",
  color: active ? BRAND_ACTIVE : "fg.muted",
  fontSize: "sm",
  fontWeight: active ? 600 : 400,
  textDecoration: "none",
  transition: "background 120ms, color 120ms",
  _hover: { bg: "bg.subtle", color: "fg" },
});

const NavLink = ({
  href,
  active,
  children,
  itemId,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
  itemId?: string;
}) => (
  <Box asChild {...navLinkStyles(active)}>
    <NextLink
      href={href}
      prefetch={false}
      onClick={() =>
        trackEvent("cta_clicked", {
          site_area: "home",
          cta_type: itemId === "publications" ? "cite" : "docs",
          content_id: `header-${itemId ?? (href.replace("/", "") || "home")}`,
        })
      }
    >
      {children}
    </NextLink>
  </Box>
);

const MegaSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <Stack gap={0}>
    <Heading
      as="h4"
      color="fg.muted"
      fontFamily="monospace"
      fontSize="xs"
      letterSpacing="0.16em"
      textTransform="uppercase"
      fontWeight={400}
      mb={2}
    >
      {title}
    </Heading>
    {children}
  </Stack>
);

const MegaLink = ({
  href,
  label,
  desc,
  analytics,
  external = false,
}: {
  href: string;
  label: string;
  desc: string;
  analytics?: AnalyticsProps;
  external?: boolean;
}) => {
  const contentId =
    analytics?.content_id ?? `mega-${label.toLowerCase().replaceAll(" ", "-")}`;
  const children = (
    <>
      <Text as="strong" fontSize="sm" fontWeight={600} mb={0}>
        {label}
      </Text>
      <Text color="fg.muted" fontSize="xs" mb={0} mt="2px">
        {desc}
      </Text>
    </>
  );

  return (
    <Box
      asChild
      display="block"
      px={2.5}
      py={2}
      borderRadius="md"
      color="fg"
      textDecoration="none"
      _hover={{ bg: "bg.subtle" }}
    >
      {external ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            trackEvent("outbound_clicked", {
              site_area: "infomap",
              cta_type: "docs",
              ...analytics,
              content_id: contentId,
              destination: href,
            })
          }
        >
          {children}
        </a>
      ) : (
        <NextLink
          href={href}
          prefetch={false}
          onClick={() =>
            trackEvent("cta_clicked", {
              site_area: "infomap",
              content_id: contentId,
              ...analytics,
            })
          }
        >
          {children}
        </NextLink>
      )}
    </Box>
  );
};

// Chakra v3 HoverCard's Trigger/Content children prop is missing from
// the published types — runtime accepts children fine, just narrow.
const HoverTrigger = HoverCard.Trigger as FC<
  PropsWithChildren<{ asChild?: boolean }>
>;
const HoverPositioner = HoverCard.Positioner as FC<PropsWithChildren>;
const HoverContent = HoverCard.Content as FC<
  PropsWithChildren<Record<string, unknown>>
>;

const InfomapMega = ({ active, href }: { active: boolean; href: string }) => (
  <HoverCard.Root
    openDelay={50}
    closeDelay={150}
    positioning={{ placement: "bottom" }}
  >
    <HoverTrigger asChild>
      <Box asChild {...navLinkStyles(active)}>
        <NextLink
          href={href}
          prefetch={false}
          onClick={() =>
            trackEvent("cta_clicked", {
              site_area: "infomap",
              cta_type: "docs",
              content_id: "header-infomap",
            })
          }
        >
          Infomap
          <Box as="span" fontSize="sm" opacity={0.7} ml={1}>
            ▾
          </Box>
        </NextLink>
      </Box>
    </HoverTrigger>
    <HoverPositioner>
      <HoverContent
        bg="bg.panel"
        borderWidth="1px"
        borderColor="border.emphasized"
        borderRadius="md"
        boxShadow="lg"
        p={5}
        w="780px"
      >
        <SimpleGrid columns={2} gap={3}>
          <MegaSection title="Software">
            <MegaLink
              href="/infomap/workbench"
              label="Workbench"
              desc="Run Infomap in your browser"
              analytics={{ cta_type: "infomap", content_id: "mega-try" }}
            />
            <MegaLink
              href="/infomap/install"
              label="Install"
              desc="Python · R · CLI · Docker"
              analytics={{ cta_type: "install", content_id: "mega-install" }}
            />
          </MegaSection>
          <MegaSection title="Documentation">
            <MegaLink
              href="/infomap/formats"
              label="Formats"
              desc="Input and output formats"
              analytics={{ cta_type: "docs", content_id: "mega-formats" }}
            />
            <MegaLink
              href="/infomap/how-it-works"
              label="How it works"
              desc="The map equation and the search algorithm"
              analytics={{ cta_type: "docs", content_id: "mega-how-it-works" }}
            />
            <MegaLink
              href={INFOMAP_PYTHON_DOCS_URL}
              label="Python documentation"
              desc="Guide, workflows, and API reference"
              external
              analytics={{ cta_type: "docs", content_id: "mega-python-api" }}
            />
            <MegaLink
              href={INFOMAP_R_DOCS_URL}
              label="R package"
              desc="R reference on r-universe"
              external
              analytics={{ cta_type: "docs", content_id: "mega-r-package" }}
            />
          </MegaSection>
        </SimpleGrid>
      </HoverContent>
    </HoverPositioner>
  </HoverCard.Root>
);

// Chakra v3's Drawer compound types omit `children` — runtime accepts it.
const DrawerCloseTrigger = Drawer.CloseTrigger as FC<
  PropsWithChildren<{ asChild?: boolean }>
>;
const DrawerTrigger = Drawer.Trigger as FC<
  PropsWithChildren<{ asChild?: boolean }>
>;
const DrawerContent = Drawer.Content as FC<
  PropsWithChildren<Record<string, unknown>>
>;
const DrawerBody = Drawer.Body as FC<
  PropsWithChildren<Record<string, unknown>>
>;
const DrawerPositioner = Drawer.Positioner as FC<PropsWithChildren>;

const MobileNav = ({ active }: { active: string }) => {
  const [open, setOpen] = useState(false);

  return (
    <Drawer.Root
      size="full"
      placement="end"
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
    >
      <DrawerTrigger asChild>
        <IconButton aria-label="Open menu" variant="ghost" size="md">
          <LuMenu />
        </IconButton>
      </DrawerTrigger>
      <Portal>
        <Drawer.Backdrop />
        <DrawerPositioner>
          <DrawerContent bg={PAGE_BG}>
            <Flex justify="flex-end" p={4}>
              <DrawerCloseTrigger asChild>
                <IconButton aria-label="Close menu" variant="ghost" size="md">
                  <LuX />
                </IconButton>
              </DrawerCloseTrigger>
            </Flex>
            <DrawerBody>
              <Stack as="nav" gap={2} mt={4}>
                {MAIN_NAV.map((item) => (
                  <Box
                    key={item.id}
                    asChild
                    display="block"
                    px={4}
                    py={3}
                    minH="44px"
                    borderRadius="md"
                    fontSize="xl"
                    fontWeight={active === item.id ? 600 : 400}
                    color={active === item.id ? BRAND_ACTIVE : "fg"}
                    textDecoration="none"
                    _hover={{ bg: "bg.subtle" }}
                  >
                    <NextLink
                      href={item.href}
                      prefetch={false}
                      onClick={() => {
                        trackEvent("cta_clicked", {
                          site_area: "home",
                          cta_type:
                            item.id === "publications" ? "cite" : "docs",
                          content_id: `mobile-header-${item.id}`,
                        });
                        setOpen(false);
                      }}
                    >
                      {item.label}
                    </NextLink>
                  </Box>
                ))}
              </Stack>
            </DrawerBody>
          </DrawerContent>
        </DrawerPositioner>
      </Portal>
    </Drawer.Root>
  );
};

export default function Header() {
  const router = useRouter();
  const top = topSection(router.pathname);

  return (
    <Box
      as="header"
      position={{ base: "static", md: "sticky" }}
      top={0}
      zIndex={50}
      bg={PAGE_BG}
      bgImage={`linear-gradient(to bottom, rgba(100, 80, 50, 0.35) 0%, rgba(0, 0, 0, 0) 100%), ${PAPER_TEXTURE}`}
      bgRepeat="no-repeat, repeat"
      bgSize="auto, 10px 10px"
    >
      <Container>
        <Flex align="center" justify="space-between" py={3} minW={0} gap={4}>
          <Box flexShrink={0}>
            <Logo size={38} />
          </Box>

          <HStack
            as="nav"
            columnGap={2}
            rowGap={0}
            flexWrap="wrap"
            display={{ base: "none", md: "flex" }}
          >
            {MAIN_NAV.map((item) => {
              const active = top === item.id;
              if (item.isInfomap) {
                return (
                  <InfomapMega key={item.id} active={active} href={item.href} />
                );
              }
              return (
                <NavLink
                  key={item.id}
                  href={item.href}
                  active={active}
                  itemId={item.id}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </HStack>

          <Box display={{ base: "block", md: "none" }}>
            <MobileNav active={top} />
          </Box>
        </Flex>
      </Container>
    </Box>
  );
}
