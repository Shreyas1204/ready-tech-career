import Chat from "@/components/Chat";
import Header from "@/components/Header";
import LottieAnimation from "@/components/LottieAnimation";

export default function ChatPage() {
  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />

      <main className="container mx-auto px-4 py-8 flex-grow flex flex-col max-w-4xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-full bg-black/50 border border-primary/40 overflow-hidden shrink-0">
            <LottieAnimation />
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">
              AI Coding Mentor
            </h1>
            <p className="text-xs text-gray-400">
              Temporary session — messages aren&apos;t saved to any database.
            </p>
          </div>
        </div>

        <div className="flex-grow flex flex-col">
          <Chat />
        </div>
      </main>
    </div>
  );
}
