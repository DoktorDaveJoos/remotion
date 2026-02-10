import React from "react";
import { Composition } from "remotion";
import { RawDemo } from "./RawDemo";
import { CodeSnippet } from "./CodeSnippet";
import { ConSergeDemo } from "./ConSergeDemo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RawDemo"
        component={RawDemo}
        durationInFrames={420}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{
          inputText: "Bankdrücken 3x8 100kg, war heute schwer",
        }}
      />
      <Composition
        id="CodeSnippet"
        component={CodeSnippet}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{
          code: `const parseWorkout = async (input: string) => {
  const result = await ai.parse(input, {
    schema: workoutSchema,
    model: "gpt-4o-mini",
  });

  return {
    exercise: result.exercise,
    sets: result.sets,
    reps: result.reps,
    weight: result.weight,
    notes: result.notes,
  };
};

// "Bankdrücken 3x8 100kg"
// → { exercise: "Bench Press", sets: 3, reps: 8, weight: 100 }`,
          language: "TypeScript",
          title: "AI Parsing Pipeline",
          subtitle: "Natural Language → Structured Data",
        }}
      />
      <Composition
        id="ConSergeDemo"
        component={ConSergeDemo}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{
          userMessage: "Ich brauche 3 Angebote für eine Wärmepumpe in meinem 180qm Neubau in Ravensburg",
        }}
      />
    </>
  );
};
