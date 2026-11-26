import React, { useEffect, useState } from "react";
import { Box, VStack } from "@kuma-ui/core";
import Slugger from "github-slugger";
import { useContentStore } from "@/stores/content";

// Turn the raw markdown already in the store into a downloaded .md file.
// Native Blob + <a download>; no dependency, no backend round-trip.
const download = (markdown: string, title: string | null) => {
  const name = (title && new Slugger().slug(title)) || "note";
  const blob = new Blob([markdown], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.md`;
  a.click();
  URL.revokeObjectURL(url);
};

// Frontmatter is always a single leading `---…---` block; no-ops when absent.
const stripFrontmatter = (markdown: string) =>
  markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");

export const DownloadButton: React.FC = () => {
  const { markdown, title } = useContentStore();
  const [open, setOpen] = useState(false);

  // Escape closes the modal.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!markdown) return null;

  const choose = (withFrontmatter: boolean) => {
    download(withFrontmatter ? markdown : stripFrontmatter(markdown), title);
    setOpen(false);
  };

  return (
    <>
      <Box
        as="button"
        type="button"
        aria-label="Download note"
        title="Download note"
        onClick={() => setOpen(true)}
        display="flex"
        alignItems="center"
        justifyContent="center"
        flexShrink={0}
        width="2.2em"
        height="2.2em"
        p={0}
        border="1px solid var(--color-muted)"
        borderRadius="0.4em"
        background="transparent"
        color="var(--color-fg)"
        cursor="pointer"
        _hover={{ backgroundColor: "var(--color-muted)" }}
      >
        {/* download icon */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </Box>

      {open && (
        <Box
          position="fixed"
          inset={0}
          zIndex={1000}
          display="flex"
          alignItems="center"
          justifyContent="center"
          background="rgba(0, 0, 0, 0.5)"
          onClick={() => setOpen(false)}
        >
          <VStack
            role="dialog"
            aria-label="Download options"
            gap="1em"
            p="1.5em"
            minWidth="20em"
            borderRadius="0.75em"
            border="1px solid var(--color-muted)"
            background="var(--main-content-bg)"
            color="var(--color-fg)"
            boxShadow="var(--main-content-box-shadow), rgba(0, 0, 0, 0.5) 0px 10px 40px"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <Box fontSize="1.15em" fontWeight="600">
              Download note
            </Box>
            <Box fontSize="0.85em" color="var(--outline-default-fg)">
              Choose whether to include the front matter (metadata).
            </Box>
            {[
              ["With front matter", true],
              ["Without front matter", false],
            ].map(([label, withFm]) => (
              <Box
                key={String(label)}
                as="button"
                type="button"
                onClick={() => choose(withFm as boolean)}
                px="1em"
                py="0.7em"
                borderRadius="0.5em"
                border="1px solid var(--color-muted)"
                background="transparent"
                color="var(--color-fg)"
                fontSize="0.95em"
                fontWeight="500"
                cursor="pointer"
                textAlign="left"
                transition="background-color 0.12s, border-color 0.12s"
                _hover={{
                  backgroundColor: "var(--color-muted)",
                  borderColor: "var(--color-primary)",
                }}
              >
                {label as string}
              </Box>
            ))}
          </VStack>
        </Box>
      )}
    </>
  );
};
