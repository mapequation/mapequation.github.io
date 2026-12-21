import {
  Box,
  Button,
  Link as CkLink,
  Container,
  chakra,
  Flex,
  Grid,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import TeX from "@matejmazur/react-katex";
import type { NextPage } from "next";
import NextLink from "next/link";
import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import * as exampleNetworks from "../../data/networks";
import * as outputExamples from "../../data/output";
import { CodeBlock, TabbedCodeBlock } from "../../shared/components/CodeBlock";
import { DocsCard } from "../../shared/components/DocsCard";
import { DocsRail, type DocsRailItem } from "../../shared/components/DocsRail";
import { PythonDocsLink } from "../../shared/components/PythonDocsLink";
import { SectionHeading } from "../../shared/components/SectionHeading";
import { SeoHead } from "../../shared/components/SeoHead";
import { Tag } from "../../shared/components/Tag";
import { INFOMAP_PYTHON_INPUTS_URL } from "../../shared/docsUrls";
import { infomapVersionLabel } from "../../shared/infomapVersion";

const formats = [
  {
    id: "InputLinkList",
    chip: ".net",
    side: "input",
    title: "Link list",
    tag: "source target [weight]",
    description:
      "Use a link list for ordinary networks where each row is an edge. This is the simplest and most portable input format.",
    details: [
      "Each row is source target [weight]. The optional weight must be non-negative. Missing weights default to 1.",
      "If a file has no recognized header, Infomap treats it as a link list.",
    ],
    figures: [
      {
        src: "/images/nine-triangles.svg",
        alt: "Network of nine triangles",
        caption:
          "Network generated from a Sierpinski fractal of three levels with nine triangles at the bottom level. The optimal solution is not the symmetric case with three modules in each supermodule.",
      },
    ],
    example: exampleNetworks.nineTriangles,
    language: "infomap",
  },
  {
    id: "InputPajek",
    chip: ".net",
    side: "input",
    title: "Pajek",
    tag: "*Vertices + *Edges",
    description:
      "Use Pajek when you need a separate node section, node names, or compatibility with existing .net files.",
    details: [
      "The node section starts with *Vertices N and the link section with *Edges N, *Links N, or *Arcs N, where N is the number of nodes or links.",
      "Text inside quotation marks gives the node name. You can assign node weights by adding a third column with positive numbers. Links are interpreted like the link-list format.",
    ],
    example: exampleNetworks.pajek,
    language: "infomap",
  },
  {
    id: "InputBipartite",
    chip: ".net",
    side: "input",
    title: "Bipartite",
    tag: "*Bipartite",
    description:
      "Use bipartite input when links connect two different node types, such as users to items or documents to words.",
    details: [
      "By default, Infomap adjusts bipartite flow so modules are detected among the primary nodes without first projecting the network. This avoids creating a dense one-mode projection.",
      "The format uses *Bipartite N, where N is the first node id of the feature node type.",
    ],
    figures: [
      {
        src: "/images/bipartite.svg",
        alt: "Bipartite network with three round and two square nodes",
        caption:
          "Bipartite network with three primary nodes and two feature nodes.",
        maxW: "7rem",
      },
    ],
    example: exampleNetworks.bipartite,
    language: "infomap",
  },
  {
    id: "InputMultilayer",
    chip: ".net",
    side: "input",
    title: "Multilayer",
    tag: "*Multilayer / *Intra / *Inter",
    description:
      "Use multilayer input when the same physical node can appear in multiple layers and movement between layers matters.",
    details: [
      "Typical use cases include temporal networks where each layer is a time slice, multiplex networks where layers are different interaction types, and coupled networks where the same nodes participate in different systems.",
      "Choose the format based on how much control you need over movement between layers. With *Multilayer, you specify all intra-layer and inter-layer links explicitly.",
      "With *Intra and *Inter, you specify intra-layer links and constrain movement between layers. With only *Intra, inter-layer links are generated automatically from the relax rate.",
    ],
    figures: [
      {
        src: "/images/fig-multilayer-models.svg",
        alt: "Three multilayer network models",
        caption:
          "Multilayer network models. (a) Explicit multilayer links between layers. (b) Intra-layer links combined with inter-layer links. (c) Intra-layer links with inter-layer movement set by a relax rate r.",
        maxW: "100%",
      },
    ],
    figuresFullWidth: true,
    example: exampleNetworks.multilayer,
    examples: [
      {
        label: "Multilayer",
        description:
          "Full multilayer input with two layers and explicit links between layers.",
        code: exampleNetworks.multilayer,
      },
      {
        label: "Intra + Inter",
        description:
          "Intra/inter-layer input, where relative inter-layer weights define layer-switching probabilities for each physical node.",
        code: exampleNetworks.multilayerIntraInter,
      },
      {
        label: "Intra",
        description:
          "Intra-layer input with inter-layer movement generated by relax rate.",
        code: exampleNetworks.multilayerIntra,
      },
    ],
    language: "infomap",
  },
  {
    id: "InputStates",
    chip: ".net",
    side: "input",
    title: "State network",
    tag: "*States",
    description:
      "Use state input for memory networks, multilayer networks, and advanced workflows where internal state nodes should be explicit.",
    details: [
      "State networks are the most general input format. They subsume multilayer networks and capture higher-order patterns like memory effects in pathway data, sparse multimodal interactions, or any flow that depends on where a walker came from, not just where it is.",
      "The *States section describes internal nodes as state_id physical_id [name]. The state id is then referenced in the *Links section.",
      "The *Vertices section is optional and follows the Pajek format. It is used to name the physical nodes.",
    ],
    figures: [
      {
        src: "/images/fig-memory-networks.svg",
        alt: "Two-step paths represented as a memory network",
        caption:
          "Two-step paths represented as a memory network. (a) Two-step paths through the central node C show two distinct flow patterns. (b) A first-order network around C cannot tell them apart. (c) A second-order memory network splits C into state nodes that remember the previous step, separating the flows.",
        maxW: "46rem",
      },
      {
        src: "/images/fig-temporal-network.svg",
        alt: "Temporal data, standard network, and memory network",
        caption:
          "Standard networks destroy temporal information. (a) Interactions along a time axis: the orange walker would have to move backward in time, breaking causality, while the blue walker guided by state nodes obeys it. (b) A first-order network allows the orange step because it ignores time. (c) A memory network constrains flows to follow the temporal ordering.",
        maxW: "38rem",
      },
    ],
    example: exampleNetworks.states,
    figuresFullWidth: true,
    language: "infomap",
  },
  {
    id: "InputNetworkJson",
    chip: ".json",
    side: "input",
    title: "Network JSON",
    tag: "nodes + edges",
    description:
      "Use the infomap-network JSON format when you generate networks programmatically or want one structured format that covers standard, bipartite, multilayer, and state networks.",
    details: [
      "Every file sets format to infomap-network and version to 1.0. The required edges array lists links as source, target, and optional weight. The optional nodes array names physical nodes and can set weights, metadata, or an initial partition path.",
      "The type field selects the network kind: standard (default), bipartite (with bipartiteStartId), multilayer (with multilayer set to full, intra, or intra-inter and per-edge layers), or state (with an explicit states array). Set directed to true for directed links.",
    ],
    example: exampleNetworks.networkJson,
    examples: [
      {
        label: "Standard",
        description:
          "A plain network. Only edges are required; the nodes array is optional and used here to name the physical nodes.",
        code: exampleNetworks.networkJson,
      },
      {
        label: "Bipartite",
        description:
          "Two node types. bipartiteStartId marks the first feature-node id.",
        code: exampleNetworks.networkJsonBipartite,
      },
      {
        label: "Multilayer",
        description:
          "With multilayer set to full, every edge lists both its source and target layer.",
        code: exampleNetworks.networkJsonMultilayer,
      },
      {
        label: "State",
        description:
          "Explicit state nodes. Edges reference state ids, and each state maps to a physical node.",
        code: exampleNetworks.networkJsonState,
      },
    ],
    language: "json",
  },
  {
    id: "OutputClu",
    chip: ".clu",
    side: "output",
    title: "Cluster file",
    tag: "-o clu",
    description:
      "Use .clu when you need a compact node-to-module assignment. This is usually the easiest output for downstream analysis.",
    details: [
      "By default, .clu outputs the top-level module assignments. To specify another level, use --clu-level <i>.",
      "If the .clu file is used as an input clustering to Infomap, the flow column is ignored and may be omitted.",
    ],
    example: outputExamples.clu,
    language: "infomap",
  },
  {
    id: "OutputTree",
    chip: ".tree",
    side: "output",
    title: "Tree",
    tag: "-o tree",
    description:
      "Use .tree when you need the full hierarchy. Each row contains the module path, node flow, node name, and node id.",
    details: [
      "Module assignments are colon-separated from coarse to fine level. Modules within each level are sorted by the total flow of the nodes they contain.",
      "The integer after the last colon is the rank within the finest-level module. The decimal number is the steady-state probability of the random walker in that node.",
    ],
    example: outputExamples.tree,
    language: "infomap",
  },
  {
    id: "OutputFtree",
    chip: ".ftree",
    side: "output",
    title: "Flow tree",
    tag: "-o ftree",
    description:
      "Use .ftree when you need the hierarchy plus flow links inside each module.",
    details: [
      "It extends .tree with *Links sections for child-node flow within modules. The first line states whether the links are undirected or directed.",
      "Links entering or leaving a module are not listed directly, but the corresponding flow is aggregated into enterFlow and exitFlow.",
    ],
    example: outputExamples.ftreeLinks,
    language: "infomap",
  },
  {
    id: "OutputNewick",
    chip: ".nwk",
    side: "output",
    title: "Newick",
    tag: "-o newick",
    description:
      "Use Newick when you want to inspect or process the hierarchy with standard tree tooling.",
    details: [
      "The format is compact and useful for dendrogram or phylogenetic-style tools that understand parenthesized tree structure.",
    ],
    example: outputExamples.newick,
    language: "newick",
  },
  {
    id: "OutputJson",
    chip: ".json",
    side: "output",
    title: "JSON",
    tag: "-o json",
    description: "Use JSON when integrating Infomap output into applications.",
    details: [
      "JSON preserves structured metadata and avoids parsing text formats. It is the best output when another app or pipeline will consume the result directly.",
    ],
    example: outputExamples.json,
    language: "json",
  },
];

const inputFormats = formats.filter((format) => format.side === "input");
const outputFormats = formats.filter((format) => format.side === "output");

const railItems: DocsRailItem[] = [
  { kind: "heading", label: "Input" },
  ...inputFormats.map(({ id, title }) => ({ id, label: title })),
  { kind: "heading", label: "Output" },
  ...outputFormats.map(({ id, title }) => ({ id, label: title })),
  { id: "OutputHeader", label: "Output header" },
  { id: "CodelengthSavings", label: "Codelength savings" },
  { id: "PhysicalAndStateOutput", label: "Physical/state output" },
  { kind: "heading", label: "Read next" },
  {
    id: "HowItWorksNext",
    label: "How it works",
    href: "/infomap/how-it-works",
  },
];

function FigureBlock({ figure }) {
  return (
    <Box
      as="figure"
      bg="bg.subtle"
      borderWidth="1px"
      borderColor="border.emphasized"
      borderRadius="md"
      p={{ base: 4, md: 5 }}
      m={0}
      maxW="100%"
      overflow="hidden"
    >
      <chakra.img
        src={figure.src}
        alt={figure.alt}
        maxW={{ base: figure.maxW ?? "18rem", md: figure.maxW ?? "100%" }}
        w="100%"
        display="block"
        mx="auto"
      />
      <Text
        as="figcaption"
        color="fg.muted"
        fontSize="sm"
        lineHeight={1.6}
        mt={3}
        mb={0}
      >
        {figure.caption}
      </Text>
    </Box>
  );
}

function FormatDescription({ format }) {
  return (
    <Stack gap={3}>
      <Text color="fg.muted" fontSize="sm" mb={0}>
        {format.description}
      </Text>

      {format.details?.map((detail) => (
        <Text key={detail} color="fg.muted" fontSize="sm" mb={0}>
          {detail}
        </Text>
      ))}
    </Stack>
  );
}

function FormatCard({ format }) {
  return (
    <DocsCard as="article" id={format.id} minW={0} maxW="100%">
      <Flex
        justify="space-between"
        align={{ base: "flex-start", md: "baseline" }}
        gap={3}
        direction={{ base: "column", md: "row" }}
        mb={2}
      >
        <SectionHeading as="h3" size="sm" anchorId={format.id}>
          {format.title}
        </SectionHeading>
        <Flex gap={2} flexWrap="wrap">
          <Tag>{format.chip}</Tag>
          <Tag>{format.tag}</Tag>
        </Flex>
      </Flex>

      {format.figures ? (
        format.figuresFullWidth ? (
          <Stack gap={4} minW={0}>
            {format.figures.map((figure) => (
              <FigureBlock key={figure.src} figure={figure} />
            ))}
            <FormatDescription format={format} />
          </Stack>
        ) : (
          <Grid
            templateColumns={{ base: "1fr", md: "3fr 2fr" }}
            gap={5}
            alignItems="start"
            minW={0}
          >
            <FormatDescription format={format} />
            <Stack gap={3} minW={0}>
              {format.figures.map((figure) => (
                <FigureBlock key={figure.src} figure={figure} />
              ))}
            </Stack>
          </Grid>
        )
      ) : (
        <FormatDescription format={format} />
      )}

      {format.examples ? (
        <TabbedCodeBlock
          ariaLabel={`${format.title} examples`}
          files={format.examples.map((example) => ({
            code: example.code,
            label: example.label,
            language: format.language,
            value: example.label,
          }))}
          mt={4}
          maxLines={15}
          renderFooter={(file) => {
            const example = format.examples.find(
              (item) => item.label === file.value,
            );
            if (!example) return null;

            return (
              <Text color="fg.muted" fontSize="sm" lineHeight={1.6} mt={2}>
                {example.description}
              </Text>
            );
          }}
        />
      ) : (
        <CodeBlock mt={4} language={format.language} maxLines={15}>
          {format.example}
        </CodeBlock>
      )}
    </DocsCard>
  );
}

const FormatsPage: NextPage = () => {
  const [active, setActive] = useState("InputLinkList");
  const [showAnnotations, setShowAnnotations] = useState(true);

  return (
    <>
      <SeoHead
        title="Infomap input and output formats"
        description="Prepare Infomap network input files and understand output formats including link lists, state networks, multilayer networks, trees, and cluster assignments."
        path="/infomap/formats/"
      />
      <Container>
        <Grid
          templateColumns={{
            base: "minmax(0, 1fr)",
            lg: "13rem minmax(0, 1fr)",
          }}
          gap={{ base: 8, lg: 12 }}
          alignItems="start"
          mt={8}
          minW={0}
        >
          <DocsRail
            items={railItems}
            active={active}
            onActiveChange={setActive}
          />

          <Box as="main" minW={0}>
            <Text color="gray.500" fontSize="sm" mb={2}>
              Documentation
            </Text>
            <Heading
              as="h1"
              textStyle="h1"
              mb={4}
              id="Formats"
              scrollMarginTop="7rem"
            >
              Prepare network data and read Infomap output
            </Heading>

            <Text
              color="gray.700"
              fontSize={{ base: "md", md: "lg" }}
              maxW="42rem"
            >
              Infomap reads plain-text network files and writes the communities
              it finds in formats suited for downstream analysis, visualization,
              and reproducible reporting.
            </Text>

            <Box as="section" mb={10}>
              <Flex
                justify="space-between"
                align="baseline"
                gap={3}
                mb={3}
                minW={0}
              >
                <SectionHeading
                  as="h2"
                  size="md"
                  id="Input"
                  anchorId="Input"
                  scrollMarginTop="7rem"
                >
                  Input
                </SectionHeading>
                <Text color="gray.500" fontSize="sm" mb={0} flexShrink={0}>
                  {inputFormats.length} formats
                </Text>
              </Flex>
              <Text color="gray.700" maxW="42rem">
                Start with a link list unless you need node names, bipartite
                flow, multilayer flow, or state nodes.
              </Text>

              <Stack gap={5}>
                {inputFormats.map((format) => (
                  <FormatCard key={format.id} format={format} />
                ))}
              </Stack>

              <DocsCard borderColor="red.200" p={4} mt={5}>
                <Text color="gray.700" fontSize="sm" mb={0}>
                  <strong>Self-links:</strong> since v2.0.0 Infomap counts
                  self-links by default. Pass <code>--no-self-links</code> to
                  exclude them. For undirected networks, Infomap follows the
                  convention of counting self-links once.
                </Text>
              </DocsCard>
            </Box>

            <Box as="section" mb={10}>
              <Flex
                justify="space-between"
                align="baseline"
                gap={3}
                mb={3}
                minW={0}
              >
                <SectionHeading
                  as="h2"
                  size="md"
                  id="Output"
                  anchorId="Output"
                  scrollMarginTop="7rem"
                >
                  Output
                </SectionHeading>
                <Text color="gray.500" fontSize="sm" mb={0} flexShrink={0}>
                  {outputFormats.length} formats
                </Text>
              </Flex>
              <Text color="gray.700" maxW="42rem">
                For most workflows use <code>.clu</code> for flat assignments
                and <code>.tree</code> for hierarchy. Write several outputs with{" "}
                <code>-o tree,ftree,clu</code>.
              </Text>

              <Stack gap={5}>
                {outputFormats.map((format) => (
                  <FormatCard key={format.id} format={format} />
                ))}
              </Stack>
            </Box>

            <DocsCard id="OutputHeader" mb={6}>
              <Flex
                justify="space-between"
                align={{ base: "flex-start", md: "baseline" }}
                direction={{ base: "column", md: "row" }}
                gap={3}
                mb={3}
              >
                <SectionHeading as="h2" size="md" anchorId="OutputHeader">
                  Output header
                </SectionHeading>
                <Button
                  type="button"
                  variant="surface"
                  size="sm"
                  onClick={() => setShowAnnotations(!showAnnotations)}
                >
                  {showAnnotations ? "Hide annotations" : "Show annotations"}
                </Button>
              </Flex>
              <Text color="gray.600" fontSize="sm">
                Every output file starts with a header that records the run.
              </Text>
              <SimpleGrid columns={{ base: 1, md: showAnnotations ? 2 : 1 }}>
                <CodeBlock mt={4} language="infomap">{`# ${infomapVersionLabel}
# ./Infomap network.net . --ftree --clu
# started at 2026-05-05, 07:23:30
# completed in 0.114 s
# partitioned into 2 levels with 2 top modules
# codelength 2.32073 bits
# relative codelength savings 9.22792%`}</CodeBlock>
                {showAnnotations && (
                  <Box
                    borderWidth="1px"
                    borderColor="border.emphasized"
                    borderRadius="md"
                    p={4}
                    fontSize="sm"
                    color="fg.muted"
                  >
                    <Stack gap={2}>
                      <Text mb={0}>Infomap version</Text>
                      <Text mb={0}>Exact command-line invocation</Text>
                      <Text mb={0}>Run timestamp</Text>
                      <Text mb={0}>Wall time</Text>
                      <Text mb={0}>Hierarchy depth and top-level count</Text>
                      <Text color="fg" fontWeight={700} mb={0}>
                        Total description length
                      </Text>
                      <Text color="fg" fontWeight={700} mb={0}>
                        Savings versus one-level baseline
                      </Text>
                    </Stack>
                  </Box>
                )}
              </SimpleGrid>
            </DocsCard>

            <DocsCard id="CodelengthSavings" title="Codelength savings" mb={6}>
              <Text color="fg.muted" fontSize="sm" maxW="38rem">
                The relative savings measures how much shorter Infomap&apos;s
                modular description is compared to the one-level baseline.
                Higher means stronger modular structure.
              </Text>
              <Box
                textAlign="center"
                py={3}
                fontSize={{ base: "lg", md: "xl" }}
              >
                <TeX math="S_L = 1 - \frac{L}{L_1}" block />
              </Box>
              <Text color="fg.muted" fontSize="sm" textAlign="center" mb={0}>
                where <TeX>L</TeX> is the codelength and <TeX>L_1</TeX> is the
                one-level codelength.
              </Text>
            </DocsCard>

            <DocsCard
              id="PhysicalAndStateOutput"
              title="Physical and state-level output"
              mb={12}
            >
              <Grid
                templateColumns={{ base: "1fr", md: "3fr 2fr" }}
                gap={5}
                alignItems="start"
              >
                <Text color="fg.muted" fontSize="sm" mb={0}>
                  For ordinary networks, output rows refer to physical nodes.
                  For memory, state, or multilayer networks, Infomap can also
                  write state-level outputs. State-level files keep internal
                  state nodes separate; physical outputs merge states that
                  represent the same physical node when possible. Higher-order
                  networks write two files for each of <code>clu</code>,{" "}
                  <code>tree</code>, and <code>ftree</code>; the extra file has{" "}
                  <code>_states</code> appended before the extension.
                </Text>
                <FigureBlock
                  figure={{
                    src: "/images/physical-and-state-nodes.svg",
                    alt: "Physical and state nodes in output",
                    caption:
                      "Network flows at different modular levels. Large circles represent physical nodes, small circles represent state nodes, and dashed areas represent modules.",
                  }}
                />
              </Grid>
            </DocsCard>

            <DocsCard id="ReadNext" title="Read next" mb={12}>
              <Flex gap={4} flexWrap="wrap">
                <CkLink asChild fontWeight={600}>
                  <NextLink href="/infomap/how-it-works">
                    How Infomap works <LuArrowRight />
                  </NextLink>
                </CkLink>
                <PythonDocsLink
                  href={INFOMAP_PYTHON_INPUTS_URL}
                  siteArea="infomap"
                  contentId="formats-python-inputs"
                >
                  Building a network in Python
                </PythonDocsLink>
              </Flex>
            </DocsCard>
          </Box>
        </Grid>
      </Container>
    </>
  );
};

export default FormatsPage;
