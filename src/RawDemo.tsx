import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
  Easing,
} from "remotion";

// Realistic human typing: ~4-5 chars/sec = ~0.15 chars/frame at 30fps
// With random pauses and bursts
const TYPING_START = 20;
const PARSE_START_DELAY = 25; // frames after typing before "AI thinking"
const PARSE_DURATION = 50; // frames of AI "thinking" animation
const RESULT_STAGGER = 12; // frames between each result line

interface RawDemoProps {
  inputText: string;
}

// Pre-generate random delays per character for realistic typing
function generateTypingTimeline(text: string, startFrame: number): number[] {
  const frames: number[] = [];
  let currentFrame = startFrame;

  for (let i = 0; i < text.length; i++) {
    frames.push(Math.round(currentFrame));
    const char = text[i];

    // Base speed: ~4-5 chars per second
    let delay = 5 + Math.sin(i * 1.7) * 2; // 3-7 frames per char

    // Longer pauses after spaces (thinking where next word starts)
    if (char === " ") delay += 4 + Math.abs(Math.sin(i * 3.1)) * 6;

    // Slight pause before numbers (switching mental mode)
    if (i < text.length - 1 && /\d/.test(text[i + 1]) && !/\d/.test(char))
      delay += 3;

    // Quick burst for numbers in sequence (muscle memory: "3x8")
    if (/[\dx]/.test(char)) delay = 3;

    // Comma = brief pause
    if (char === ",") delay += 8;

    currentFrame += delay;
  }

  return frames;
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

  const typingTimeline = React.useMemo(
    () => generateTypingTimeline(inputText, TYPING_START),
    [inputText]
  );

  const lastTypingFrame = typingTimeline[typingTimeline.length - 1] + 5;

  // Count chars visible at current frame
  let charsTyped = 0;
  for (let i = 0; i < typingTimeline.length; i++) {
    if (frame >= typingTimeline[i]) charsTyped = i + 1;
    else break;
  }

  const displayedText = inputText.slice(0, charsTyped);
  const isTyping = frame >= TYPING_START && charsTyped < inputText.length;

  // AI Thinking phase
  const thinkStart = lastTypingFrame + PARSE_START_DELAY;
  const thinkEnd = thinkStart + PARSE_DURATION;
  const isThinking = frame >= thinkStart && frame < thinkEnd;

  // Results phase
  const resultsStart = thinkEnd;

  // Cursor blink
  const cursorVisible =
    frame >= TYPING_START &&
    (isTyping || isThinking || Math.floor(frame / 10) % 2 === 0);

  // Thinking progress bar
  const thinkProgress = interpolate(
    frame,
    [thinkStart, thinkEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Thinking dots animation
  const thinkDots = isThinking
    ? ".".repeat((Math.floor((frame - thinkStart) / 8) % 3) + 1)
    : "";

  // Logo fade in at end
  const totalFrames = resultsStart + structuredData.length * RESULT_STAGGER + 40;
  const logoOpacity = interpolate(
    frame,
    [totalFrames - 30, totalFrames - 10],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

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
        <div style={{ fontSize: 24, color: "#444" }}>
          Natural Language → Structured Data
        </div>
      </div>

      {/* Input Area */}
      <div
        style={{
          background: "linear-gradient(135deg, #141420 0%, #1a1a2e 100%)",
          borderRadius: 24,
          padding: 40,
          marginBottom: 40,
          border: `1px solid ${isThinking ? "#6c63ff33" : "#2a2a3e"}`,
          boxShadow: isThinking
            ? "0 8px 32px rgba(108,99,255,0.15)"
            : "0 8px 32px rgba(0,0,0,0.4)",
          transition: "border-color 0.3s, box-shadow 0.3s",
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
            fontSize: 36,
            color: "#e0e0e0",
            minHeight: 56,
            fontWeight: 500,
            lineHeight: 1.4,
          }}
        >
          {displayedText}
          {cursorVisible && frame < resultsStart && (
            <span style={{ color: "#6c63ff", fontWeight: 200, marginLeft: 2 }}>
              |
            </span>
          )}
          {!displayedText && frame < TYPING_START && (
            <span style={{ color: "#333" }}>Type your workout...</span>
          )}
        </div>
      </div>

      {/* AI Thinking indicator */}
      {isThinking && (
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <span style={{ fontSize: 22, color: "#6c63ff", fontWeight: 600 }}>
              🧠 AI parsing{thinkDots}
            </span>
          </div>
          {/* Progress bar */}
          <div
            style={{
              height: 4,
              borderRadius: 2,
              background: "#1a1a2e",
              overflow: "hidden",
              marginLeft: 80,
              marginRight: 80,
            }}
          >
            <div
              style={{
                height: "100%",
                borderRadius: 2,
                background: "linear-gradient(90deg, #6c63ff, #a855f7)",
                width: `${thinkProgress * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Check mark after thinking */}
      {frame >= thinkEnd && frame < thinkEnd + 20 && (
        <div
          style={{
            textAlign: "center",
            fontSize: 22,
            color: "#4ade80",
            marginBottom: 20,
            fontWeight: 600,
            opacity: interpolate(
              frame,
              [thinkEnd, thinkEnd + 8, thinkEnd + 15, thinkEnd + 20],
              [0, 1, 1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ),
          }}
        >
          ✅ Parsed
        </div>
      )}

      {/* Structured Results */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {structuredData.map((item, index) => {
          const itemStart = resultsStart + index * RESULT_STAGGER;
          const progress = spring({
            frame: frame - itemStart,
            fps,
            config: { damping: 15, stiffness: 100, mass: 0.9 },
          });

          if (frame < itemStart) return null;

          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                background:
                  "linear-gradient(135deg, #141420 0%, #1a1a2e 100%)",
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
              <span style={{ fontSize: 28, color: "#e0e0e0", fontWeight: 500 }}>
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
            background:
              "linear-gradient(135deg, #6c63ff 0%, #a855f7 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}
        >
          Raw
        </div>
        <div style={{ fontSize: 24, color: "#555", fontWeight: 500 }}>
          Log workouts in natural language
        </div>
      </div>
    </AbsoluteFill>
  );
};
