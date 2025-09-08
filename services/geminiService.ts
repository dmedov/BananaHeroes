import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { MotivationMode } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface Chapter {
  scenario: string;
  storyText: string;
}

interface Story {
  title: string;
  chapters: Chapter[];
}


/**
 * Analyzes multiple images and returns a combined description.
 */
export const analyzeImages = async (
  images: Array<{ base64: string; mimeType: string }>
): Promise<string> => {
  const imageParts = images.map(image => ({
    inlineData: {
      data: image.base64,
      mimeType: image.mimeType,
    },
  }));
  
  const textPart = {
    text: "Briefly describe the main subject in each of these images as a list. Focus on their appearance and key characteristics. Combine these into a single description. This description will be used to generate creative scenarios that incorporate all these characters working together as a team.",
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts: [...imageParts, textPart] },
  });

  return response.text.trim();
};

const getStyleInstructions = (mode: MotivationMode): string => {
  switch (mode) {
    case 'gentle':
      return "The tone should be soft, reassuring, and nurturing. Use words of comfort and calm encouragement. Focus on self-care and gentle progress. The heroes should be depicted in a supportive and peaceful manner.";
    case 'hard':
      return "The tone should be tough, direct, and intense, like a drill sergeant or a demanding coach. Use strong, commanding language. Focus on discipline, strength, and overcoming challenges. The heroes should look powerful and determined.";
    case 'comedy':
      return "The tone should be humorous, witty, and lighthearted. Use puns, jokes, and funny situations. The scenarios can be absurd or silly. The heroes should be in a comical or unexpected situation related to the medication.";
    case 'random_fun':
      return "The tone should be absurd, surreal, wildly imaginative, and humorous. Think 'anything is possible'. The goal is to surprise and amuse the user with unexpected, funny, and completely unreal scenarios. The heroes could be interacting with bizarre objects or in impossible situations related to their medication.";
    case 'middle':
    default:
      return "The tone should be heroic, empowering, and motivational. Use inspiring language that builds confidence. Focus on strength, courage, and achieving goals. The heroes should look strong and iconic.";
  }
};


/**
 * Generates a multi-chapter story with scenarios and texts for medication doses.
 */
export const generateStoryScenarios = async (
  drugName: string,
  totalDoses: number,
  imageDescription: string,
  motivationMode: MotivationMode
): Promise<Story> => {
  const styleInstruction = getStyleInstructions(motivationMode);

  const prompt = `You are a world-class storyteller and creative director for a health app. The user has selected a "${motivationMode}" motivational style. The user's hero team is described as: "${imageDescription}".

Your task is to create a cohesive and engaging story in ${totalDoses} chapters for a user taking their medication, "${drugName}". The story MUST feature all the described heroes, having them interact and work together. It should have a clear beginning, middle, and end.

**Style and Tone Guidelines:** ${styleInstruction}

For the entire story, provide:
1.  A "title": An epic and engaging title for the story.
2.  A list of "chapters": Exactly ${totalDoses} chapters that form the narrative.

For each chapter, provide:
1.  A "scenario": A short, visually descriptive instruction for an AI image editor. This should describe a complete scene for that part of the story, featuring all the heroes. Be specific, imaginative, and ensure it builds upon the previous chapter's scenario. For example, if the heroes are in a forest, Chapter 1 could be "The heroes discover a glowing ${drugName} pill on a mossy rock," and Chapter 2 could be "The heroes, now energized by the pill, are seen leaping over a wide river in the forest together."
2.  A "storyText": A short (1-2 sentences) narrative for the user that tells that part of the story, matching the scenario and the selected tone.

Ensure the story flows logically from one chapter to the next. Do not repeat ideas.

Return the response as a single JSON object with a "title" and a "chapters" array.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "An epic and engaging title for the story.",
          },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                scenario: {
                  type: Type.STRING,
                  description: "A short, visually descriptive scenario for an image for this chapter.",
                },
                storyText: {
                  type: Type.STRING,
                  description: "A short piece of the story narrative for the user for this chapter, matching the selected style.",
                },
              },
              required: ["scenario", "storyText"],
            },
            description: `An array of exactly ${totalDoses} chapters.`,
          },
        },
        required: ["title", "chapters"],
      },
    },
  });

  try {
    const jsonText = response.text.trim();
    const story = JSON.parse(jsonText);
    if (!story.title || !Array.isArray(story.chapters) || story.chapters.length === 0) {
        throw new Error("AI did not return a valid story.");
    }
    return story;
  } catch (e) {
    console.error("Failed to parse story from AI response:", response.text);
    throw new Error("There was an issue generating a creative story. Please try again.");
  }
};


/**
 * Edits an image based on a provided scenario prompt.
 */
export const generateImageForScenario = async (
  images: Array<{ base64: string; mimeType: string }>,
  scenario: string,
  drugName: string
): Promise<string> => {
   const imageParts = images.map(image => ({
    inlineData: {
      data: image.base64,
      mimeType: image.mimeType,
    },
  }));
  
  const textPrompt = `You are an expert image editor. Your task is to creatively combine the characters from ALL of the provided images into a single, new, cohesive scene based on this scenario: "${scenario}". The medication is "${drugName}".

**Instructions:**
- You MUST return an edited image that features all characters together.
- The final image should be a seamless blend of the characters from the original images into the new scene.
- Keep the original heroes recognizable.
- Make the scene fun, empowering, and visually interesting.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [...imageParts, { text: textPrompt }],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  let generatedImageUrl: string | null = null;
  
  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        const imageMimeType = part.inlineData.mimeType;
        generatedImageUrl = `data:${imageMimeType};base64,${base64ImageBytes}`;
        break; // Found an image, no need to look further
      }
    }
  }

  // Fallback to the first original image if the AI fails to generate one
  if (!generatedImageUrl) {
    console.warn("AI did not return an image for scenario:", scenario, ". Falling back to first original image.");
     if (images.length > 0) {
        return `data:${images[0].mimeType};base64,${images[0].base64}`;
    }
    throw new Error("No image generated and no fallback image available.");
  }

  return generatedImageUrl;
};
