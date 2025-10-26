import React, { useState, useCallback } from 'react';
import { generateImage } from './services/geminiService';

// --- Helper Components (defined outside App to prevent re-renders) ---

const Spinner: React.FC = () => (
  <div className="flex justify-center items-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
  </div>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M9.315 7.585a.75.75 0 01.32.623c0 .414-.336.75-.75.75h-4.5a.75.75 0 010-1.5h4.5a.75.75 0 01.43.127zm6.93 2.122a.75.75 0 01.623-.32h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75c0-.236.109-.45.287-.58zm-1.12-5.934a.75.75 0 01.127.43v4.5a.75.75 0 01-1.5 0v-4.5a.75.75 0 01.75-.75c.236 0 .45.109.58.287zM11.021 15.97a.75.75 0 01.321.623c0 .414-.335.75-.75.75h-4.5a.75.75 0 010-1.5h4.5a.75.75 0 01.429.127zm7.409-2.122a.75.75 0 01.623-.32h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75c0-.236.108-.45.287-.58zM15.97 11.022a.75.75 0 01.127.43v4.5a.75.75 0 01-1.5 0v-4.5a.75.75 0 01.75-.75c.236 0 .45.109.58.287zM11.25 2.25a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zm-4.133.85a.75.75 0 01.623.32l2.625 4.5a.75.75 0 01-1.299.75L6.08 3.42a.75.75 0 01.321-.623zm10.633 4.82a.75.75 0 01.623.32l2.625 4.5a.75.75 0 11-1.3.75l-2.625-4.5a.75.75 0 01.675-1.07z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75zm-9 13.5a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
    </svg>
);

interface PromptFormProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
}

const PromptForm: React.FC<PromptFormProps> = ({ prompt, setPrompt, onSubmit, isLoading }) => {
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoading) {
            onSubmit();
        }
    };
    
    return (
        <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="relative">
                 <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the image you want to create..."
                    rows={5}
                    className="w-full bg-slate-800 border-2 border-slate-700 rounded-lg p-4 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all duration-300 resize-none placeholder-slate-500"
                    disabled={isLoading}
                    aria-label="Image prompt"
                />
            </div>
            <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white py-3 px-6 rounded-lg shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
            >
                {isLoading ? (
                    <>
                        <Spinner />
                        <span>Generating...</span>
                    </>
                ) : (
                    <>
                        <SparklesIcon className="w-5 h-5" />
                        <span>Generate</span>
                    </>
                )}
            </button>
        </form>
    );
};

interface AspectRatioSelectorProps {
    selectedRatio: '9:16' | '16:9';
    setSelectedRatio: (ratio: '9:16' | '16:9') => void;
    isLoading: boolean;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selectedRatio, setSelectedRatio, isLoading }) => {
    const ratios: ('9:16' | '16:9')[] = ['9:16', '16:9'];
    
    return (
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-2 text-center" id="aspect-ratio-label">Aspect Ratio</label>
            <div className="flex justify-center gap-3 bg-slate-900/50 p-1 rounded-lg" role="group" aria-labelledby="aspect-ratio-label">
                {ratios.map((ratio) => (
                     <button
                        key={ratio}
                        type="button"
                        onClick={() => setSelectedRatio(ratio)}
                        disabled={isLoading}
                        className={`w-full py-2 px-4 rounded-md text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 disabled:cursor-not-allowed ${
                            selectedRatio === ratio 
                            ? 'bg-cyan-500 text-white shadow' 
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                        }`}
                        aria-pressed={selectedRatio === ratio}
                     >
                        {ratio} {ratio === '9:16' ? '(Portrait)' : '(Landscape)'}
                     </button>
                ))}
            </div>
        </div>
    );
};


interface ImageDisplayProps {
    imageUrl: string | null;
    isLoading: boolean;
    error: string | null;
    aspectRatio: '9:16' | '16:9';
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageUrl, isLoading, error, aspectRatio }) => {
    const containerClasses = aspectRatio === '9:16' 
        ? 'max-w-sm aspect-[9/16]'
        : 'max-w-2xl aspect-[16/9]';

    return (
        <div className={`w-full mx-auto bg-slate-800/50 rounded-lg flex items-center justify-center p-2 border-2 border-slate-700/50 transition-all duration-300 ${containerClasses}`}>
            {isLoading && (
                 <div className="text-center space-y-2">
                    <Spinner />
                    <p className="text-slate-400">Crafting your vision...</p>
                 </div>
            )}
            {error && !isLoading && (
                 <div className="text-center text-red-400 p-4">
                     <p className="font-semibold">Generation Failed</p>
                     <p className="text-sm">{error}</p>
                 </div>
            )}
            {!isLoading && !error && imageUrl && (
                <img 
                    src={imageUrl} 
                    alt="Generated cinematic render" 
                    className="w-full h-full object-contain rounded-md animate-fade-in"
                />
            )}
            {!isLoading && !error && !imageUrl && (
                 <div className="text-center text-slate-500 p-4">
                    <p>Your cinematic render will appear here.</p>
                    <p className="text-sm">Describe a scene and click "Generate".</p>
                </div>
            )}
        </div>
    );
};

// --- Main App Component ---

const App: React.FC = () => {
    const initialPrompt = "Wide shot, low angle showing a plump pig in dewy grass, early morning fog drifting over a calm sea in the background. Mood: serene, ironic calm before chaos. Semi-realistic 3D render, bold cinematic lighting, subtle blue undertone.";
    const [prompt, setPrompt] = useState<string>(initialPrompt);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');

    const handleGenerateImage = useCallback(async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setImageUrl(null);

        try {
            const url = await generateImage(prompt, aspectRatio);
            setImageUrl(url);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, [prompt, aspectRatio]);
    
    const handleDownloadImage = useCallback(() => {
        if (!imageUrl) return;

        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = 'cinematic-3d-render.jpeg'; // Suggested filename
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [imageUrl]);

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
            `}</style>

            <main className="w-full max-w-4xl mx-auto space-y-8">
                <header className="text-center">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                        Cinematic 3D Image Generator
                    </h1>
                    <p className="mt-2 text-slate-400">Bring your creative visions to life with AI.</p>
                </header>

                <div className="bg-slate-800 rounded-xl shadow-2xl shadow-slate-950/50 p-6 space-y-6 border border-slate-700">
                    <PromptForm
                        prompt={prompt}
                        setPrompt={setPrompt}
                        onSubmit={handleGenerateImage}
                        isLoading={isLoading}
                    />
                    <AspectRatioSelector
                        selectedRatio={aspectRatio}
                        setSelectedRatio={setAspectRatio}
                        isLoading={isLoading}
                    />
                </div>
                
                <div className="space-y-4">
                    <ImageDisplay 
                        imageUrl={imageUrl}
                        isLoading={isLoading}
                        error={error}
                        aspectRatio={aspectRatio}
                    />

                    {!isLoading && imageUrl && (
                        <div className="flex justify-center">
                             <button
                                onClick={handleDownloadImage}
                                className="flex items-center justify-center gap-2 font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 py-2 px-5 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                                aria-label="Download generated image"
                            >
                                <DownloadIcon className="w-5 h-5" />
                                <span>Download Image</span>
                            </button>
                        </div>
                    )}
                </div>


                <footer className="text-center text-slate-600 text-sm">
                    <p>Powered by Google Gemini</p>
                </footer>
            </main>
        </div>
    );
};

export default App;