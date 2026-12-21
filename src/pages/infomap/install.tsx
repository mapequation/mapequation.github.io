import {
  Box,
  Link as CkLink,
  Container,
  Flex,
  Grid,
  Heading,
  Icon,
  Stack,
  Table,
  Text,
} from "@chakra-ui/react";
import type { NextPage } from "next";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { LuArrowRight, LuMonitor, LuTerminal } from "react-icons/lu";
import { type AnalyticsProps, trackEvent } from "../../shared/analytics";
import { CodeBlock } from "../../shared/components/CodeBlock";
import { DocsCard } from "../../shared/components/DocsCard";
import { DocsRail, type DocsRailItem } from "../../shared/components/DocsRail";
import { SectionHeading } from "../../shared/components/SectionHeading";
import { SeoHead } from "../../shared/components/SeoHead";
import { Tag } from "../../shared/components/Tag";
import { ApiDocumentationLinks } from "../../shared/compounds/ApiDocumentationLinks";
import {
  INFOMAP_PYTHON_DOCS_URL,
  INFOMAP_PYTHON_QUICKSTART_URL,
  INFOMAP_R_DOCS_URL,
} from "../../shared/docsUrls";
import {
  getManualCommandCopyProps,
  selectionElement,
} from "../../shared/installCopyTracking";

type InstallMethod = {
  command?: string;
  commandContentId?: string;
  commands?: [string, string][];
  custom?: "binaries";
  description: string;
  id: string;
  label: string;
  language: string;
  links?: [string, string][];
  package?: AnalyticsProps["package"];
  recommended?: boolean;
  tags: string[];
  title: string;
};

const installMethods: InstallMethod[] = [
  {
    id: "PythonPackage",
    label: "Python",
    title: "Python package",
    package: "python",
    recommended: true,
    description:
      "Start here for most research workflows. The package installs both the Python API and the infomap command-line tool.",
    tags: ["Python 3.11+", "macOS", "Linux", "Windows"],
    command: "pip install infomap",
    commandContentId: "pip-install",
    commands: [
      ["Upgrade an existing installation", "pip install --upgrade infomap"],
      ["Verify the installation", "infomap -v"],
    ],
    links: [
      ["PyPI", "//pypi.org/project/infomap/"],
      ["Python quick start", INFOMAP_PYTHON_QUICKSTART_URL],
      ["Python documentation", INFOMAP_PYTHON_DOCS_URL],
    ],
    language: "shell",
  },
  {
    id: "RPackage",
    label: "R",
    title: "R package",
    package: "r",
    description:
      "Use the R package when Infomap is part of an R analysis workflow. Pre-built binaries are published on r-universe.",
    tags: ["R", "r-universe"],
    command:
      'install.packages("infomap", repos = c("https://mapequation.r-universe.dev", "https://cloud.r-project.org"))',
    commandContentId: "r-install",
    links: [["r-universe", INFOMAP_R_DOCS_URL]],
    language: "r",
  },
  {
    id: "HomebrewCli",
    label: "CLI",
    title: "Native CLI with Homebrew",
    package: "homebrew",
    description:
      "Use Homebrew when you want the native command-line tool without installing the Python package.",
    tags: ["macOS", "Linux", "CLI"],
    command: "brew install mapequation/infomap/infomap",
    commandContentId: "homebrew-install",
    commands: [
      [
        "Tap and install separately",
        "brew tap mapequation/infomap\nbrew install infomap",
      ],
      ["Upgrade with the normal Homebrew flow", "brew upgrade infomap"],
    ],
    links: [["Homebrew tap", "//github.com/mapequation/homebrew-infomap"]],
    language: "shell",
  },
  {
    id: "Docker",
    label: "Docker",
    title: "Docker",
    package: "docker",
    description:
      "Use the container image for reproducible CLI runs in CI, teaching material, or shared compute environments.",
    tags: ["Docker", "amd64", "arm64"],
    command:
      'docker run -it --rm -v "$(pwd)":/data ghcr.io/mapequation/infomap:latest [infomap arguments]',
    commandContentId: "docker-run",
    links: [
      [
        "ghcr.io/mapequation/infomap",
        "//github.com/mapequation/infomap/pkgs/container/infomap",
      ],
    ],
    language: "shell",
  },
  {
    id: "JavaScriptPackage",
    label: "TypeScript",
    title: "TypeScript package",
    package: "typescript",
    description:
      "Use the WebAssembly worker package to embed Infomap in browser, Node.js, and TypeScript applications.",
    tags: ["TypeScript", "NPM"],
    command: "npm install @mapequation/infomap",
    commandContentId: "npm-install",
    links: [["npm", "//www.npmjs.com/package/@mapequation/infomap"]],
    language: "shell",
  },
  {
    id: "DownloadBinary",
    label: "Binaries",
    title: "Standalone binaries",
    description:
      "Use a standalone binary when you only need the executable. OpenMP builds may be faster on larger networks but require OpenMP runtime libraries.",
    tags: ["macOS", "Linux", "Windows", "OpenMP"],
    custom: "binaries",
    links: [
      ["Latest release", "//github.com/mapequation/infomap/releases/latest"],
    ],
    language: "shell",
  },
  {
    id: "CompilingFromSource",
    label: "Source",
    title: "Build from source",
    package: "source",
    description:
      "Build locally when you want to modify Infomap, inspect the implementation, or compile with custom flags. Requires a working gcc or clang toolchain.",
    tags: ["gcc", "clang"],
    command:
      "git clone git@github.com:mapequation/infomap.git\ncd infomap\nmake build-native",
    commandContentId: "source-build",
    commands: [
      ["Build without OpenMP", "make build-native OPENMP=0"],
      ["Show available CLI options", "./Infomap --help"],
    ],
    links: [["GitHub repository", "//github.com/mapequation/infomap"]],
    language: "shell",
  },
];

const railItems: DocsRailItem[] = [
  ...installMethods.map(({ id, label }) => ({ id, label })),
  { id: "Running", label: "Run Infomap" },
  { id: "WorkbenchLinks", label: "Link to workbench" },
  { kind: "heading", label: "Read next" },
  { id: "FormatsNext", label: "Formats", href: "/infomap/formats" },
];

const workbenchLinkExample = `async function infomapWorkbenchUrl({ network, args }) {
  const json = JSON.stringify({ v: 1, network, args });
  const compressed = new Blob([json])
    .stream()
    .pipeThrough(new CompressionStream("deflate"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const s = btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  return \`https://mapequation.org/infomap/workbench/#s=\${s}\`;
}

const url = await infomapWorkbenchUrl({
  network: {
    name: "triangles.net",
    value: "# source target\\n1 2\\n2 3\\n3 1\\n3 4\\n4 5\\n5 6\\n6 4",
  },
  args: "--two-level --directed",
});
window.open(url, "_blank");`;

function MethodCard({ method }: { method: InstallMethod }) {
  return (
    <DocsCard
      as="article"
      id={method.id}
      borderColor={method.recommended ? "border.emphasized" : "border"}
      position="relative"
    >
      {method.recommended && (
        <Box
          position="absolute"
          top="-0.7rem"
          left={5}
          borderRadius="sm"
          bg="bg.panel"
          borderColor="border.emphasized"
          borderWidth="1px"
          px={2}
          py={1}
          fontFamily="monospace"
          fontSize="xs"
          letterSpacing="0.08em"
          textTransform="uppercase"
        >
          Recommended for research workflows
        </Box>
      )}

      <Flex
        justify="space-between"
        align={{ base: "flex-start", md: "baseline" }}
        gap={3}
        direction={{ base: "column", md: "row" }}
        mb={2}
      >
        <SectionHeading as="h2" size="md" anchorId={method.id}>
          {method.title}
        </SectionHeading>
        <Flex gap={2} flexWrap="wrap">
          {method.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Flex>
      </Flex>

      <Text color="fg.muted" fontSize="sm">
        {method.description}
      </Text>

      {method.custom === "binaries" ? (
        <BinaryTable />
      ) : (
        <CodeBlock
          language={method.language}
          copyEvent="command_copied"
          copyProperties={{
            site_area: "install",
            cta_type: "install",
            package: method.package,
            content_id: method.commandContentId,
            copy_method: "button",
          }}
          data-content-id={method.commandContentId}
          data-install-command
          data-package={method.package}
        >
          {method.command}
        </CodeBlock>
      )}

      {method.commands && method.commands.length > 0 && (
        <Box mt={3}>
          <Stack gap={4} mt={3}>
            {method.commands.map(([title, command]) => (
              <Box key={title}>
                <Text color="fg.muted" fontSize="sm" mb={2}>
                  {title}
                </Text>
                <CodeBlock
                  language={method.language}
                  copyEvent="command_copied"
                  copyProperties={{
                    site_area: "install",
                    cta_type: "install",
                    package: method.package,
                    content_id: `${method.id}-${title
                      .toLowerCase()
                      .replaceAll(" ", "-")}`,
                    copy_method: "button",
                  }}
                  data-content-id={`${method.id}-${title
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                  data-install-command
                  data-package={method.package}
                >
                  {command}
                </CodeBlock>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {method.links && method.links.length > 0 && (
        <Flex gap={4} flexWrap="wrap" mt={4} pt={4} borderTopWidth="1px">
          {method.links.map(([label, href]) => (
            <CkLink
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              fontSize="sm"
              fontWeight={600}
              onClick={() =>
                trackEvent("outbound_clicked", {
                  site_area: "install",
                  cta_type: "install",
                  package: method.package,
                  content_id: `${method.id}-${label
                    .toLowerCase()
                    .replaceAll(" ", "-")}`,
                  destination: href,
                })
              }
            >
              {label} <LuArrowRight />
            </CkLink>
          ))}
        </Flex>
      )}
    </DocsCard>
  );
}

function BinaryLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      onClick={() =>
        trackEvent("outbound_clicked", {
          site_area: "install",
          cta_type: "install",
          content_id: children,
          destination: href,
        })
      }
    >
      {children}
    </a>
  );
}

function BinaryTable() {
  return (
    <Box overflowX="auto">
      <Table.Root variant="outline">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader />
            <Table.ColumnHeader>OpenMP</Table.ColumnHeader>
            <Table.ColumnHeader>Without OpenMP</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <Icon as={LuMonitor} color="fg.muted" mr={2} />
              Windows
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-win.zip">
                infomap-win.zip
              </BinaryLink>
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-win-noomp.zip">
                infomap-win-noomp.zip
              </BinaryLink>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>
              <Icon as={LuMonitor} color="fg.muted" mr={2} />
              macOS
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-mac.zip">
                infomap-mac.zip
              </BinaryLink>
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-mac-noomp.zip">
                infomap-mac-noomp.zip
              </BinaryLink>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>
              <Icon as={LuTerminal} color="fg.muted" mr={2} />
              Ubuntu
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-ubuntu.zip">
                infomap-ubuntu.zip
              </BinaryLink>
            </Table.Cell>
            <Table.Cell>
              <BinaryLink href="//github.com/mapequation/infomap/releases/latest/download/infomap-ubuntu-noomp.zip">
                infomap-ubuntu-noomp.zip
              </BinaryLink>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
}

const InstallPage: NextPage = () => {
  const [active, setActive] = useState("PythonPackage");

  useEffect(() => {
    function trackManualCommandCopy() {
      const selection = window.getSelection();
      const selectedText = selection?.toString() ?? "";
      const element =
        selectionElement(selection?.anchorNode ?? null) ??
        selectionElement(selection?.focusNode ?? null);
      const props = getManualCommandCopyProps(selectedText, element);

      if (props) trackEvent("command_copied", props);
    }

    document.addEventListener("copy", trackManualCommandCopy);
    return () => document.removeEventListener("copy", trackManualCommandCopy);
  }, []);

  return (
    <>
      <SeoHead
        title="Install Infomap for Python, R, CLI, Docker, and TypeScript"
        description="Install Infomap with pip, R, Homebrew, Docker, binaries, TypeScript, or source builds, then run flow-based community detection from your workflow."
        path="/infomap/install/"
      />
      <Container>
        <Grid
          templateColumns={{ base: "1fr", lg: "13rem 1fr" }}
          gap={{ base: 8, lg: 12 }}
          alignItems="start"
          mt={8}
        >
          <DocsRail
            items={railItems}
            active={active}
            onActiveChange={(next) => {
              setActive(next);
              const method = installMethods.find((item) => item.id === next);
              if (method) {
                trackEvent("cta_clicked", {
                  site_area: "install",
                  cta_type: "install",
                  package: method.package,
                  content_id: `install-section-${next}`,
                });
              }
            }}
          />

          <Box as="main">
            <Text color="gray.500" fontSize="sm" mb={2}>
              Documentation
            </Text>
            <Heading
              as="h1"
              textStyle="h1"
              mb={4}
              id="Install"
              scrollMarginTop="7rem"
            >
              Install Infomap for Python, R, CLI, Docker, and TypeScript
            </Heading>

            <Text
              color="gray.700"
              fontSize={{ base: "md", md: "lg" }}
              maxW="42rem"
            >
              For most researchers, the Python package is the best starting
              point: it installs both the Python API and the{" "}
              <code>infomap</code> command-line tool. Use R for analysis
              workflows, Docker for reproducible compute environments, or
              standalone binaries when you only need the executable.
            </Text>

            <Flex gap={2} flexWrap="wrap" mb={8}>
              {["Python 3.11+", "CLI included", "macOS / Linux / Windows"].map(
                (tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ),
              )}
            </Flex>

            <DocsCard title="Package documentation" mb={8}>
              <Text color="fg.muted" fontSize="sm" mb={4}>
                Use these references once Infomap is installed in Python or R.
              </Text>
              <ApiDocumentationLinks
                siteArea="install"
                pythonContentId="install-python-docs-top"
                rContentId="install-r-docs-top"
              />
            </DocsCard>

            <Stack gap={6}>
              {installMethods.map((method) => (
                <MethodCard key={method.id} method={method} />
              ))}
            </Stack>

            <DocsCard id="Running" title="Run Infomap" mt={8} mb={12}>
              <Text color="fg.muted">
                After installation, the command-line form is:
              </Text>
              <CodeBlock>infomap [options] network_data destination</CodeBlock>

              <Text color="fg.muted" mt={5}>
                For example:
              </Text>
              <CodeBlock language="shell">
                {
                  "infomap network.net out\ninfomap --two-level --directed network.net out"
                }
              </CodeBlock>

              <Text color="fg.muted" mt={5}>
                List all available options with:
              </Text>
              <CodeBlock language="shell">infomap --help</CodeBlock>
            </DocsCard>

            <DocsCard id="WorkbenchLinks" title="Link to the workbench" mb={12}>
              <Text color="fg.muted">
                Web apps can open the Infomap workbench with a network and
                options already filled in. Put them in a JSON object, compress
                it with zlib deflate, encode it as base64url without padding,
                and pass it in the URL fragment as <code>#s=</code>. The
                fragment is never sent to a server, so the network stays in the
                browser.
              </Text>
              <CodeBlock language="javascript">
                {workbenchLinkExample}
              </CodeBlock>

              <Text color="fg.muted" mt={5}>
                <code>v</code> must be <code>1</code>.{" "}
                <code>network.value</code> is the network in any{" "}
                <CkLink asChild>
                  <NextLink href="/infomap/formats">input format</NextLink>
                </CkLink>{" "}
                and can be up to 200,000 characters, and <code>args</code> holds
                the Infomap options. The workbench opens with these inputs
                loaded, and the user starts the run.
              </Text>
            </DocsCard>

            <DocsCard id="ReadNext" title="Read next" mb={12}>
              <Flex gap={4} flexWrap="wrap">
                <CkLink asChild fontWeight={600}>
                  <NextLink href="/infomap/formats">
                    Input and output formats <LuArrowRight />
                  </NextLink>
                </CkLink>
              </Flex>
            </DocsCard>
          </Box>
        </Grid>
      </Container>
    </>
  );
};

export default InstallPage;
