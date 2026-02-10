import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from "remotion";

const TYPING_START = 25;

interface ConServeDemoProps {
  userMessage: string;
}

// Generate realistic typing timeline
function generateTypingTimeline(text: string, startFrame: number): number[] {
  const frames: number[] = [];
  let currentFrame = startFrame;
  for (let i = 0; i < text.length; i++) {
    frames.push(Math.round(currentFrame));
    const char = text[i];
    let delay = 5 + Math.sin(i * 1.7) * 2;
    if (char === " ") delay += 4 + Math.abs(Math.sin(i * 3.1)) * 6;
    if (char === ",") delay += 8;
    if (/\d/.test(char)) delay = 3;
    currentFrame += delay;
  }
  return frames;
}

const steps = [
  { icon: "🔍", text: "Recherchiert Fachbetriebe in Ravensburg" },
  { icon: "📞", text: "Kontaktiert 3 Anbieter in deinem Namen" },
  { icon: "📋", text: "Holt Angebote & Verfügbarkeiten ein" },
  { icon: "📊", text: "Erstellt Vergleich mit Empfehlung" },
];

const results = [
  { name: "Müller Wärmetechnik", price: "18.400 €", time: "KW 12", rating: "⭐ Empfehlung" },
  { name: "Haustechnik Bodensee", price: "21.200 €", time: "KW 14", rating: "Premium" },
  { name: "EcoHeat Allgäu", price: "16.900 €", time: "KW 16", rating: "Preis-Tipp" },
];

export const ConSergeDemo: React.FC<ConServeDemoProps> = ({ userMessage }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const typingTimeline = React.useMemo(
    () => generateTypingTimeline(userMessage, TYPING_START),
    [userMessage]
  );
  const lastTypingFrame = typingTimeline[typingTimeline.length - 1] + 5;

  let charsTyped = 0;
  for (let i = 0; i < typingTimeline.length; i++) {
    if (frame >= typingTimeline[i]) charsTyped = i + 1;
    else break;
  }
  const displayedText = userMessage.slice(0, charsTyped);
  const isTyping = frame >= TYPING_START && charsTyped < userMessage.length;

  // Phases
  const sendFrame = lastTypingFrame + 15;
  const messageSent = frame >= sendFrame;
  const thinkStart = sendFrame + 20;
  const stepDuration = 35;
  const stepsEnd = thinkStart + steps.length * stepDuration + 20;
  const resultsStart = stepsEnd + 15;
  const resultStagger = 18;
  const brandStart = resultsStart + results.length * resultStagger + 50;

  // Cursor blink
  const cursorVisible =
    frame >= TYPING_START && !messageSent &&
    (isTyping || Math.floor(frame / 10) % 2 === 0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#faf9f7",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: 50,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 30,
        paddingBottom: 20,
        borderBottom: "2px solid #eee",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "linear-gradient(135deg, #4338ca, #6366f1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: 22, fontWeight: 800,
          }}>C</div>
          <span style={{ fontSize: 28, fontWeight: 700, color: "#1a1a2e", letterSpacing: "-0.02em" }}>
            ConSerge
          </span>
          <span style={{
            fontSize: 14, fontWeight: 600, color: "#6366f1",
            background: "#ede9fe", padding: "3px 10px", borderRadius: 20,
          }}>Beta</span>
        </div>
        <span style={{ fontSize: 18, color: "#999" }}>con-serge.com</span>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, overflow: "hidden" }}>

        {/* User message being typed */}
        <div style={{
          alignSelf: "flex-end",
          maxWidth: "85%",
          opacity: frame >= TYPING_START ? 1 : 0,
        }}>
          <div style={{
            background: messageSent ? "#4338ca" : "#eee",
            color: messageSent ? "white" : "#333",
            borderRadius: "22px 22px 6px 22px",
            padding: "18px 26px",
            fontSize: 26,
            lineHeight: 1.5,
            fontWeight: 450,
            transition: "background 0.3s, color 0.3s",
          }}>
            {displayedText}
            {cursorVisible && (
              <span style={{ color: messageSent ? "#a5b4fc" : "#999", fontWeight: 200, marginLeft: 2 }}>|</span>
            )}
          </div>
        </div>

        {/* ConSerge thinking & working */}
        {frame >= thinkStart && (
          <div style={{
            alignSelf: "flex-start",
            maxWidth: "90%",
            opacity: spring({ frame: frame - thinkStart, fps, config: { damping: 20 } }),
          }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 10, marginBottom: 14,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: "linear-gradient(135deg, #4338ca, #6366f1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontSize: 16, fontWeight: 800,
              }}>C</div>
              <span style={{ fontSize: 18, fontWeight: 600, color: "#6366f1" }}>ConSerge übernimmt</span>
            </div>

            {/* Steps */}
            <div style={{
              background: "white",
              borderRadius: 20,
              padding: "20px 28px",
              border: "1px solid #e5e5e5",
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}>
              {steps.map((step, i) => {
                const stepStart = thinkStart + i * stepDuration;
                const stepProgress = interpolate(
                  frame, [stepStart, stepStart + 20], [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
                const isDone = frame >= stepStart + stepDuration - 5;
                if (frame < stepStart) return null;
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    opacity: stepProgress,
                    transform: `translateX(${(1 - stepProgress) * 30}px)`,
                  }}>
                    <span style={{ fontSize: 26 }}>{isDone ? "✅" : step.icon}</span>
                    <span style={{
                      fontSize: 22, color: isDone ? "#16a34a" : "#555",
                      fontWeight: isDone ? 600 : 400,
                    }}>{step.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Results */}
        {frame >= resultsStart && (
          <div style={{
            alignSelf: "flex-start",
            width: "95%",
          }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 10, marginBottom: 14,
              opacity: spring({ frame: frame - resultsStart, fps, config: { damping: 20 } }),
            }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e" }}>
                📊 3 Angebote gefunden
              </span>
              <span style={{ fontSize: 16, color: "#999" }}>2-3 Tage später</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {results.map((r, i) => {
                const itemStart = resultsStart + i * resultStagger;
                const progress = spring({
                  frame: frame - itemStart, fps,
                  config: { damping: 14, stiffness: 100, mass: 0.8 },
                });
                if (frame < itemStart) return null;
                const isRecommended = r.rating === "⭐ Empfehlung";
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: isRecommended ? "linear-gradient(135deg, #f5f3ff, #ede9fe)" : "white",
                    borderRadius: 16, padding: "18px 24px",
                    border: isRecommended ? "2px solid #6366f1" : "1px solid #e5e5e5",
                    boxShadow: isRecommended ? "0 4px 16px rgba(99,102,241,0.15)" : "0 2px 8px rgba(0,0,0,0.04)",
                    opacity: progress,
                    transform: `translateY(${(1 - progress) * 20}px)`,
                  }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e" }}>{r.name}</span>
                      <span style={{ fontSize: 16, color: "#888" }}>Verfügbar ab {r.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <span style={{
                        fontSize: 14, fontWeight: 600,
                        color: isRecommended ? "#6366f1" : r.rating === "Preis-Tipp" ? "#16a34a" : "#888",
                        background: isRecommended ? "#ede9fe" : r.rating === "Preis-Tipp" ? "#f0fdf4" : "#f5f5f5",
                        padding: "4px 12px", borderRadius: 20,
                      }}>{r.rating}</span>
                      <span style={{
                        fontSize: 26, fontWeight: 800,
                        color: isRecommended ? "#4338ca" : "#1a1a2e",
                      }}>{r.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Brand bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        paddingTop: 20, borderTop: "2px solid #eee", marginTop: 16,
        opacity: interpolate(frame, [brandStart, brandStart + 20], [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{
          fontSize: 38, fontWeight: 800, letterSpacing: "-0.02em",
          background: "linear-gradient(135deg, #4338ca, #6366f1)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>ConSerge</div>
        <div style={{ fontSize: 20, color: "#999", fontWeight: 500 }}>
          Sag was du brauchst. Wir erledigen den Rest.
        </div>
      </div>
    </AbsoluteFill>
  );
};
