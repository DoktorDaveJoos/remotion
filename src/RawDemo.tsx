import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from "remotion";

const TYPING_SPEED = 2; // characters per frame
const TYPING_START = 15; // frame to start typing
const PARSE_DELAY = 20; // frames after typing finishes before results show
const RESULT_STAGGER = 8; // frames between each result line

interface RawDemoProps {
  inputText: string;
}

const structuredData = [
  { label: "Übung", value: "Bankdrücken (Bench Press)", icon: "🏋️" },
  { label: "Sätze", value: "3 × 8", icon: "🔄" },
  { label: "Gewicht", value: "100 kg", icon: "⚡" },
  { label: "Notiz", value: "war heute schwer", icon: "📝" },
];

export const RawDemo: React.FC<RawDemoProps> = ({ inputText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const typingEnd = TYPING_START + Math.ceil(inputText.length / TYPING_SPEED);
  const charsTyped = Math.max(
    0,
    Math.min(
      inputText.length,
      Math.floor((frame - TYPING_START) * TYPING_SPEED)
    )
  );
  const displayedText = inputText.slice(0, charsTyped);
  const isTyping = frame >= TYPING_START && charsTyped < inputText.length;

  const resultsStart = typingEnd + PARSE_DELAY;

  // Cursor blink
  const cursorVisible = frame >= TYPING_START && (isTyping || Math.floor(frame / 8) % 2 === 0);

  // Processing indicator
  const isProcessing = frame >= typingEnd && frame < resultsStart;
  const processingDots = isProcessing ? ".".repeat((Math.floor(frame / 6) % 3) + 1) : "";

  // Logo fade in at end
  const logoOpacity = interpolate(frame, [150, 170], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0f",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: 60,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 50,
          left: 60,
          right: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontSize: 28,
            color: "#666",
            fontWeight: 500,
            letterSpacing: "0.05em",
          }}
        >
          raw-gym.com
        </div>
        <div
          style={{
            fontSize: 24,
            color: "#444",
          }}
        >
          Natural Language → Structured Data
        </div>
      </div>

      {/* Input Area - Phone-like mockup */}
      <div
        style={{
          background: "linear-gradient(135deg, #141420 0%, #1a1a2e 100%)",
          borderRadius: 24,
          padding: 40,
          marginBottom: 40,
          border: "1px solid #2a2a3e",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            fontSize: 18,
            color: "#555",
            marginBottom: 16,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          ✏️ Quick Log
        </div>
        <div
          style={{
            fontSize: 38,
            color: "#e0e0e0",
            minHeight: 56,
            fontWeight: 500,
            lineHeight: 1.4,
          }}
        >
          {displayedText}
          {cursorVisible && (
            <span
              style={{
                color: "#6c63ff",
                fontWeight: 200,
                marginLeft: 2,
              }}
            >
              |
            </span>
          )}
          {!displayedText && frame < TYPING_START && (
            <span style={{ color: "#333" }}>Type your workout...</span>
          )}
        </div>
      </div>

      {/* Processing indicator */}
      {isProcessing && (
        <div
          style={{
            textAlign: "center",
            fontSize: 24,
            color: "#6c63ff",
            marginBottom: 20,
            fontWeight: 500,
          }}
        >
          Parsing{processingDots}
        </div>
      )}

      {/* Structured Results */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {structuredData.map((item, index) => {
          const itemStart = resultsStart + index * RESULT_STAGGER;
          const progress = spring({
            frame: frame - itemStart,
            fps,
            config: {
              damping: 15,
              stiffness: 120,
              mass: 0.8,
            },
          });

          if (frame < itemStart) return null;

          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                background: "linear-gradient(135deg, #141420 0%, #1a1a2e 100%)",
                borderRadius: 16,
                padding: "20px 28px",
                border: "1px solid #2a2a3e",
                transform: `translateX(${interpolate(progress, [0, 1], [60, 0])}px)`,
                opacity: progress,
              }}
            >
              <span style={{ fontSize: 32, marginRight: 20 }}>{item.icon}</span>
              <span
                style={{
                  fontSize: 22,
                  color: "#6c63ff",
                  fontWeight: 700,
                  minWidth: 140,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontSize: 28,
                  color: "#e0e0e0",
                  fontWeight: 500,
                }}
              >
                {item.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Logo / Branding */}
      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: 60,
          right: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: logoOpacity,
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            background: "linear-gradient(135deg, #6c63ff 0%, #a855f7 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}
        >
          Raw
        </div>
        <div
          style={{
            fontSize: 24,
            color: "#555",
            fontWeight: 500,
          }}
        >
          Log workouts in natural language
        </div>
      </div>
    </AbsoluteFill>
  );
};
