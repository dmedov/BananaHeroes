import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroUploader } from './components/HeroUploader';
import { MedicationForm } from './components/MedicationForm';
import { ModeSelector } from './components/ModeSelector';
import { LoadingSpinner } from './components/LoadingSpinner';
import { analyzeImages, generateStoryScenarios, generateImageForScenario } from './services/geminiService';
import type { Motivation, HeroImage, MotivationMode } from './types';
import { AlertCircle, Zap } from 'lucide-react';
import { StorySlider } from './components/StorySlider';

const App: React.FC = () => {
  // Generator state
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [drugName, setDrugName] = useState<string>('My Medication');
  const [doses, setDoses] = useState<number>(3);
  const [motivationMode, setMotivationMode] = useState<MotivationMode>('middle');
  const [motivations, setMotivations] = useState<Motivation[]>([]);
  const [storyTitle, setStoryTitle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (heroImages.length === 0 || !drugName || doses <= 0) {
      setError("Please upload at least one hero image, enter a drug name, and set at least one dose.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setMotivations([]);
    setStoryTitle(null);

    const loadingMessages = [
      "Writing your heroes' epic...",
      "Sketching the first chapter...",
      "Illustrating a pivotal moment...",
      "Bringing the legend to life...",
      "Finalizing the grand finale..."
    ];

    try {
      setLoadingMessage("Analyzing your heroes' photos...");
      const imageDescription = await analyzeImages(heroImages);
      
      setLoadingMessage("Weaving your tale...");
      const story = await generateStoryScenarios(drugName, doses, imageDescription, motivationMode);
      setStoryTitle(story.title);

      const newMotivations: Motivation[] = [];
      for (let i = 0; i < story.chapters.length; i++) {
        const chapter = story.chapters[i];
        const chapterNumber = i + 1;

        if (chapterNumber > doses) break;

        setLoadingMessage(`${loadingMessages[i % loadingMessages.length]} (Chapter ${chapterNumber} of ${doses})`);
        
        const imageUrl = await generateImageForScenario(
          heroImages,
          chapter.scenario,
          drugName
        );
        
        const newMotivation: Motivation = {
          imageUrl,
          text: chapter.storyText,
          doseNumber: chapterNumber,
        };

        newMotivations.push(newMotivation);
        setMotivations([...newMotivations]);
      }
    } catch (e: unknown) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred while generating your story.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [heroImages, drugName, doses, motivationMode]);
  
  const handleCloseStory = useCallback(() => {
    setMotivations([]);
    setStoryTitle(null);
  }, []);

  const isFormComplete = heroImages.length > 0 && drugName.trim() !== '' && doses > 0;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Your Mission, Should You Choose to Accept It...</h2>
            <p className="text-gray-500 mb-6">Create a personalized story to stick to your medication plan. Just follow the steps below!</p>
            
            <div className="space-y-8">
               <div>
                <h3 className="text-lg font-semibold text-indigo-600 mb-3 border-b-2 border-indigo-200 pb-2">Step 1: Choose Your Hero(es)</h3>
                <HeroUploader onImageUpload={setHeroImages} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-indigo-600 mb-3 border-b-2 border-indigo-200 pb-2">Step 2: Set Your Regimen</h3>
                <MedicationForm
                  drugName={drugName}
                  setDrugName={setDrugName}
                  doses={doses}
                  setDoses={setDoses}
                />
              </div>
               <div>
                <h3 className="text-lg font-semibold text-indigo-600 mb-3 border-b-2 border-indigo-200 pb-2">Step 3: Choose Your Story's Style</h3>
                <ModeSelector selectedMode={motivationMode} onModeChange={setMotivationMode} />
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
               <button
                onClick={handleGenerate}
                disabled={!isFormComplete || isLoading}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-full shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none"
              >
                <Zap size={24} />
                {isLoading ? 'Generating Story...' : 'Generate My Story'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg flex items-center gap-3 animate-fade-in" role="alert">
              <AlertCircle className="h-6 w-6 text-red-500" />
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="text-center p-8 bg-white rounded-2xl shadow-lg animate-fade-in">
              <LoadingSpinner />
              <p className="mt-4 text-lg font-semibold text-indigo-600">{loadingMessage}</p>
            </div>
          )}
        </div>
      </main>

      {!isLoading && motivations.length > 0 && (
        <StorySlider
          storyTitle={storyTitle}
          motivations={motivations}
          onClose={handleCloseStory}
        />
      )}
    </div>
  );
};

export default App;