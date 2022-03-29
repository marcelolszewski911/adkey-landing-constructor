import { useConstructorContext } from "@/dashboard/sites/providers";
import React from "react";
import Mustache from "mustache";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Eye,
  Tablet,
  Laptop,
  Computer,
  Smartphone,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useFormContext } from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type DeviceType = "mobile" | "tablet" | "laptop" | "desktop";

const previewClasses = {
  mobile: "max-w-[375px] max-h-[667px]",
  tablet: "max-w-[768px] max-h-[1024px]",
  laptop: "max-w-[1366px] max-h-[768px]",
  desktop: "max-w-full max-h-full",
};

type Props = {
  isActive: boolean;
};

export const ConstructorPreview = ({ isActive }: Props) => {
  const [renderedUrl, setRenderedUrl] = React.useState<string | null>(null);

  const {
    templateFiles,
    selectedLanguage,
    site: { template },
    languages,
  } = useConstructorContext();

  const [previewDevice, setPreviewDevice] =
    React.useState<DeviceType>("desktop");
  const [isFullscreenPreview, setIsFullscreenPreview] = React.useState(false);
  const [isRendering, setIsRendering] = React.useState(false);
  const [isFrameLoading, setIsFrameLoading] = React.useState(true);

  const iframeRef = React.useRef<HTMLIFrameElement>(null);
  const renderTimeoutRef = React.useRef<NodeJS.Timeout>(null);
  const currentUrlRef = React.useRef<string>(null);
  const scrollPositionRef = React.useRef<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const form = useFormContext();
  const data = form.watch();

  const memoizedData = React.useMemo(() => {
    return data;
  }, [JSON.stringify(data), selectedLanguage?.code]);

  const renderWithData = React.useCallback(
    async (data: any) => {
      // @ts-ignore
      data.lang = {
        current: { ...selectedLanguage },
        list: languages.sort(
          (a, b) => Number(b.isDefault) - Number(a.isDefault),
        ),
        isMultiLang: languages.length > 1,
      };

      if (templateFiles.length === 0) {
        console.warn("No template files available");
        return;
      }

      setIsRendering(true);

      try {
        // Find the main HTML file
        const htmlFile = templateFiles.find(
          (f) => f.path === "index.html" || f.path.endsWith(".html"),
        );

        if (!htmlFile || typeof htmlFile.content !== "string") {
          throw new Error("No HTML template found");
        }

        const templateData = {
          ...data,
          __slugify: () => (str: unknown, render: any) => {
            if (typeof str !== "string") return "";

            if (typeof render !== "function") return "";

            const slug = render(str);

            return slug
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_+|_+$/g, "");
          },
        };

        // Render mustache template
        const renderedHtml = Mustache.render(htmlFile.content, templateData);

        // Replace asset references with blob URLs
        let processedHtml = renderedHtml;

        templateFiles.forEach((file) => {
          if (file.url && file.path !== htmlFile.path) {
            // Replace various possible path formats
            const patterns = [
              new RegExp(`src=["']\\.\/${file.path}["']`, "g"),
              new RegExp(`href=["']\\.\/${file.path}["']`, "g"),
              new RegExp(`src=["']${file.path}["']`, "g"),
              new RegExp(`href=["']${file.path}["']`, "g"),
              new RegExp(`url\\(["']?\\.\/${file.path}["']?\\)`, "g"),
              new RegExp(`url\\(["']?${file.path}["']?\\)`, "g"),
            ];

            patterns.forEach((pattern) => {
              processedHtml = processedHtml.replace(pattern, (match) => {
                // For SVG files, ensure we're using the blob URL directly
                if (file.path.endsWith(".svg")) {
                  if (match.includes("src=")) return `src="${file.url}"`;
                  if (match.includes("href=")) return `href="${file.url}"`;
                  if (match.includes("url(")) return `url("${file.url}")`;
                } else {
                  // For other files, use the existing replacement logic
                  if (match.includes("src=")) return `src="${file.url}"`;
                  if (match.includes("href=")) return `href="${file.url}"`;
                  if (match.includes("url(")) return `url("${file.url}")`;
                }
                return match;
              });
            });
          }
        });

        // Embed CSS and JS files
        const cssFiles = templateFiles.filter(
          (f) => f.path.endsWith(".css") && typeof f.content === "string",
        );

        const jsFiles = templateFiles.filter(
          (f) => f.path.endsWith(".js") && typeof f.content === "string",
        );

        // Inject CSS
        if (cssFiles.length > 0) {
          const cssContent = cssFiles
            .map((f) => {
              let content = f.content;
              // Replace URLs in CSS content
              if (typeof content === "string") {
                content = Mustache.render(content, data);
                // Match url() patterns in CSS
                content = content.replace(
                  /url\(['"]?([^'"()]+)['"]?\)/g,
                  (match, url) => {
                    // Find matching file in templateFiles
                    const matchingFile = templateFiles.find(
                      (file) =>
                        file.path === url ||
                        file.path === url.replace("./", ""),
                    );
                    if (matchingFile?.url) {
                      return `url('${matchingFile.url}')`;
                    }
                    return match;
                  },
                );
              }
              return content;
            })
            .join("\n");
          const styleTag = `<style>\n${cssContent}\n</style>`;

          if (processedHtml.includes("</head>")) {
            processedHtml = processedHtml.replace(
              "</head>",
              `${styleTag}\n</head>`,
            );
          } else {
            processedHtml = `${styleTag}\n${processedHtml}`;
          }
        }

        // Process script tags in HTML for URL replacements
        processedHtml = processedHtml.replace(
          /<script>([\s\S]*?)<\/script>/g,
          (_: string, scriptContent: string) => {
            // Look for variable assignments with file paths
            const processedContent = scriptContent.replace(
              /(var|let|const)\s+(\w+)\s*=\s*['"]([^'"]+)['"]/g,
              (
                varMatch: string,
                declaration: string,
                varName: string,
                path: string,
              ) => {
                // Find matching file in templateFiles
                const matchingFile = templateFiles.find(
                  (file) =>
                    file.path === path || file.path === path.replace("./", ""),
                );
                if (matchingFile?.url) {
                  return `${declaration} ${varName} = "${matchingFile.url}"`;
                }
                return varMatch;
              },
            );
            return `<script>${processedContent}</script>`;
          },
        );

        // Inject JS files as is
        if (jsFiles.length > 0) {
          const jsContent = jsFiles.map((f) => f.content).join("\n");
          const scriptTag = `<script>\n${jsContent}\n</script>`;

          if (processedHtml.includes("</body>")) {
            processedHtml = processedHtml.replace(
              "</body>",
              `${scriptTag}\n</body>`,
            );
          } else {
            processedHtml = `${processedHtml}\n${scriptTag}`;
          }
        }

        // Add placeholder handler script
        const placeholderHandlerScript = `
          <script>
            (function() {
              // Set placeholders in window context
              const config = ${template?.config ?? {}};
              window.placeholders = config.placeholders || {};
              
              const originalFetch = window.fetch;
              window.fetch = async function(url, options) {
                // Check if URL is a placeholder
                if (typeof url === 'string' && url.startsWith('http')) {
                  // Try to find matching placeholder
                  const placeholder = window.placeholders?.[url];
                  if (placeholder) {
                    // Return a mock response with placeholder content
                    return new Response(JSON.stringify(placeholder), {
                      status: 200,
                      headers: {
                        'Content-Type': 'application/json'
                      }
                    });
                  }
                  // If no placeholder found, throw error
                  throw new Error(\`No placeholder found for URL: \${url}\`);
                }
                // For non-placeholder URLs, use original fetch
                return originalFetch(url, options);
              };
            })();
          </script>
        `;

        if (processedHtml.includes("<head>")) {
          processedHtml = processedHtml.replace(
            "<head>",
            `${placeholderHandlerScript}\n<head>`,
          );
        } else {
          processedHtml = `${placeholderHandlerScript}\n${processedHtml}`;
        }

        // Create blob URL for the complete HTML
        const htmlBlob = new Blob([processedHtml], { type: "text/html" });
        const newUrl = URL.createObjectURL(htmlBlob);

        // Clean up previous URL
        if (currentUrlRef.current) {
          URL.revokeObjectURL(currentUrlRef.current);
        }

        currentUrlRef.current = newUrl;
        setRenderedUrl(newUrl);
      } catch (err) {
        console.error("Template rendering failed:", err);
        throw new Error(
          `Template rendering failed: ${
            err instanceof Error ? err.message : "Unknown error"
          }`,
        );
      } finally {
        setIsRendering(false);
      }
    },
    [templateFiles, setRenderedUrl, languages],
  );

  // Debounced rendering effect
  React.useEffect(() => {
    if (renderTimeoutRef.current) {
      clearTimeout(renderTimeoutRef.current);
    }

    renderTimeoutRef.current = setTimeout(() => {
      renderWithData(memoizedData);
    }, 1000); // Reduced debounce time

    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
  }, [memoizedData, renderWithData]);

  // Handle iframe src updates
  React.useEffect(() => {
    if (!renderedUrl || !iframeRef.current) return;

    const iframe = iframeRef.current;

    // Save current scroll position before updating
    try {
      if (iframe.contentWindow) {
        scrollPositionRef.current = {
          x: iframe.contentWindow.scrollX,
          y: iframe.contentWindow.scrollY,
        };
      }
    } catch (e) {
      // Ignore cross-origin errors
    }

    // Only update if the URL actually changed
    if (iframe.src !== renderedUrl) {
      setIsFrameLoading(true);
      iframe.src = renderedUrl;

      // Add load event handler to restore scroll
      const handleLoad = () => {
        // Use multiple attempts to restore scroll position
        const maxAttempts = 5;
        let attempts = 0;

        const tryRestoreScroll = () => {
          try {
            if (iframe.contentWindow && iframe.contentDocument) {
              // Disable smooth scrolling at the document level
              const style = document.createElement("style");
              style.textContent =
                "html, body { scroll-behavior: auto !important; }";
              iframe.contentDocument.head.appendChild(style);

              // Force immediate scroll
              iframe.contentWindow.scrollTo({
                left: scrollPositionRef.current.x,
                top: scrollPositionRef.current.y,
                behavior: "auto",
              });

              // Try again after a short delay to ensure it worked
              if (attempts < maxAttempts) {
                attempts++;
                setTimeout(tryRestoreScroll, 50);
              } else {
                // Clean up the style after all attempts
                setTimeout(() => {
                  try {
                    if (style && style.parentNode) {
                      style.parentNode.removeChild(style);
                    }
                  } catch (e) {
                    // Ignore cleanup errors
                  }
                }, 100);

                // Hide the skeleton after successful scroll restoration
                setIsFrameLoading(false);
              }
            }
          } catch (e) {
            // Ignore cross-origin errors
            // Still hide the skeleton even if there was an error
            if (attempts >= maxAttempts) {
              setIsFrameLoading(false);
            }
          }
        };

        // Start the first attempt
        tryRestoreScroll();
      };

      iframe.addEventListener("load", handleLoad, { once: true });
    }
  }, [renderedUrl]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
      }
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
  }, []);

  if (!isActive) return null;

  return (
    <div
      className={cn(
        "rounded-lg overflow-hidden transition-all border m-4 shadow-sm",
        isFullscreenPreview ? "fixed inset-0 z-50 bg-background" : "h-full",
      )}
    >
      <div className="flex h-10 items-center justify-between border-b bg-muted/40 px-4">
        <div className="flex items-center gap-2">
          {isFullscreenPreview && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFullscreenPreview(false)}
                  type="button"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <span>Закрыть полноэкранный режим</span>
              </TooltipContent>
            </Tooltip>
          )}
          <span className="text-sm font-medium">
            Preview {isRendering && "(Rendering...)"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(previewDevice === "mobile" && "bg-muted")}
                onClick={() => setPreviewDevice("mobile")}
                type="button"
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Мобильная версия</span>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(previewDevice === "tablet" && "bg-muted")}
                onClick={() => setPreviewDevice("tablet")}
                type="button"
              >
                <Tablet className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Планшетная версия</span>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(previewDevice === "laptop" && "bg-muted")}
                onClick={() => setPreviewDevice("laptop")}
                type="button"
              >
                <Laptop className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Ноутбучная версия</span>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(previewDevice === "desktop" && "bg-muted")}
                onClick={() => setPreviewDevice("desktop")}
                type="button"
              >
                <Computer className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Десктоп версия</span>
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-1 h-4" />

          {!isFullscreenPreview && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFullscreenPreview(true)}
                  type="button"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <span>Полноэкранный режим</span>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      <div className="relative h-full">
        {isRendering && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
            <div className="text-sm text-muted-foreground">Rendering...</div>
          </div>
        )}

        <div
          className={cn(
            "relative",
            previewDevice !== "desktop" && "mt-4",
            previewClasses[previewDevice],
            "mx-auto h-full w-full",
          )}
        >
          {isFrameLoading && (
            <div className="absolute inset-0 z-10 bg-muted/20 backdrop-blur-[1px]">
              <Skeleton className="w-full h-full" />
            </div>
          )}

          <iframe
            key={selectedLanguage?.code}
            ref={iframeRef}
            className={cn("w-full h-full border-0")}
            sandbox="allow-scripts allow-same-origin allow-downloads"
          />
        </div>
      </div>
    </div>
  );
};
