import TournamentOrganizer from '@/components/TournamentOrganizer';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8fafc] dark:bg-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
          Football Tournament Organizer
        </h1>
        <TournamentOrganizer />
      </div>
    </main>
  );
}