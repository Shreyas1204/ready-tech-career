import Header from "@/components/Header";
import AddProblemForm from "@/components/AddProblemForm";

export default function AddProblemPage() {
  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Add New Coding Problem</h1>
          <p className="text-sm text-gray-400">
            Protected by your server&apos;s <code className="text-gray-200">ADMIN_SECRET</code> environment variable.
          </p>
        </div>
        <AddProblemForm />
      </main>
    </div>
  );
}
