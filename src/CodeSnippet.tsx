import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from "remotion";

interface CodeSnippetProps {
  code: string;
  language: string;
  title: string;
  subtitle: string;
}

// Simple syntax highlighting with colors
const tokenize = (line: string): { text: string; color: string }[] => {
  const tokens: { text: string; color: string }[] = [];
  const patterns: [RegExp, string][] = [
    [/^(\s*\/\/.*)$/, "#6a9955"], // comments
    [/(const|let|var|async|await|return|import|from|export)\b/, "#c586c0"], // keywords
    [/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/, "#ce9178"], // strings
    [/\b(\d+)\b/, "#b5cea8"], // numbers
    [/(=>|\.|\{|\}|\(|\)|\[|\]|,|;|:)/, "#d4d4d4"], // punctuation
    [/\b(string|number|boolean)\b/, "#4ec9b0"], // types
  ];

  let remaining = line;
  while (remaining.length > 0) {
    let matched = false;
    for (const [pattern, color] of patterns) {
      const match = remaining.match(pattern);
      if (match && match.index !== undefined) {
        if (match.index > 0) {
          tokens.push({ text: remaining.slice(0, match.index), color: "#9cdcfe" });
        }
        tokens.push({ text: match[0], color });
        remaining = remaining.slice(match.index + match[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ text: remaining[0], color: "#9cdcfe" });
      remaining = remaining.slice(1);
    }
  }
  return tokens;
};

const LINE_DELAY = 6; // frames between each line appearing
const LINE_START = 30; // frame when first line starts

export const CodeSnippet: React.FC<CodeSnippetProps> = ({
  code,
  language,
  title,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = code.split("\n");

  // Title animation
  const titleProgress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 100, mass: 0.8 },
  });

  // Subtitle
  const subtitleProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 15, stiffness: 100, mass: 0.8 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0d1117",
        fontFamily: '"Cascadia Code", "Fira Code", "JetBrains Mono", monospace',
        padding: 50,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Title Bar */}
      <div
        style={{
          marginBottom: 8,
          opacity: titleProgress,
          transform: `translateY(${interpolate(titleProgress, [0, 1], [-20, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 42,
            fontWeight: 700,
            color: "#e6edf3",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          marginBottom: 30,
          opacity: subtitleProgress,
          transform: `translateY(${interpolate(subtitleProgress, [0, 1], [-15, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 24,
            color: "#6c63ff",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontWeight: 500,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Editor Window */}
      <div
        style={{
          flex: 1,
          background: "#161b22",
          borderRadius: 16,
          border: "1px solid #30363d",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
        }}
      >
        {/* Tab Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "12px 20px",
            background: "#0d1117",
            borderBottom: "1px solid #30363d",
            gap: 16,
          }}
        >
          {/* Traffic lights */}
          <div style={{ display: "flex", gap: 8 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#ff5f57",
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#febc2e",
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#28c840",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 16,
              color: "#8b949e",
              marginLeft: 8,
            }}
          >
            parser.ts
          </div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: 14,
              color: "#484f58",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {language}
          </div>
        </div>

        {/* Code Content */}
        <div
          style={{
            flex: 1,
            padding: "24px 28px",
            overflow: "hidden",
          }}
        >
          {lines.map((line, lineIndex) => {
            const lineStart = LINE_START + lineIndex * LINE_DELAY;
            const lineProgress = spring({
              frame: frame - lineStart,
              fps,
              config: { damping: 20, stiffness: 150, mass: 0.5 },
            });

            if (frame < lineStart) return null;

            const tokens = tokenize(line);

            // Typing effect: reveal characters progressively
            const totalChars = line.length;
            const framesAfterStart = frame - lineStart;
            const charsVisible = Math.min(
              totalChars,
              Math.floor(framesAfterStart * 4)
            );

            let charCount = 0;

            return (
              <div
                key={lineIndex}
                style={{
                  display: "flex",
                  fontSize: 22,
                  lineHeight: 1.7,
                  opacity: lineProgress,
                  whiteSpace: "pre",
                }}
              >
                {/* Line number */}
                <span
                  style={{
                    color: "#484f58",
                    minWidth: 45,
                    textAlign: "right",
                    marginRight: 24,
                    userSelect: "none",
                    fontSize: 20,
                  }}
                >
                  {lineIndex + 1}
                </span>
                {/* Code tokens */}
                <span>
                  {tokens.map((token, tokenIndex) => {
                    const tokenStart = charCount;
                    charCount += token.text.length;
                    const tokenEnd = charCount;

                    if (tokenStart >= charsVisible) return null;

                    const visibleText =
                      tokenEnd <= charsVisible
                        ? token.text
                        : token.text.slice(0, charsVisible - tokenStart);

                    return (
                      <span key={tokenIndex} style={{ color: token.color }}>
                        {visibleText}
                      </span>
                    );
                  })}
                  {/* Cursor on current line */}
                  {charsVisible < totalChars && charsVisible > 0 && (
                    <span
                      style={{
                        color: "#6c63ff",
                        fontWeight: 200,
                      }}
                    >
                      |
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer branding */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 20,
          opacity: interpolate(frame, [200, 220], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            background: "linear-gradient(135deg, #6c63ff 0%, #a855f7 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          @DavidJoos6
        </div>
        <div
          style={{
            fontSize: 20,
            color: "#484f58",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          #buildinpublic
        </div>
      </div>
    </AbsoluteFill>
  );
};
