"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";

interface TestCase {
  input: string;
  output: string;
}

export default function AddProblemForm() {
  const [adminSecret, setAdminSecret] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [testCases, setTestCases] = useState<TestCase[]>([
    { input: "", output: "" },
  ]);
  const [defaultCodeJava, setDefaultCodeJava] = useState("");
  const [harnessJava, setHarnessJava] = useState("");
  const [defaultCodeC, setDefaultCodeC] = useState("");
  const [harnessC, setHarnessC] = useState("");
  const [defaultCodeCpp, setDefaultCodeCpp] = useState("");
  const [harnessCpp, setHarnessCpp] = useState("");

  const handleTestCaseChange = (
    index: number,
    field: keyof TestCase,
    value: string
  ) => {
    const updatedTestCases = [...testCases];
    updatedTestCases[index][field] = value;
    setTestCases(updatedTestCases);
  };

  const addTestCase = () =>
    setTestCases([...testCases, { input: "", output: "" }]);

  const removeTestCase = (index: number) => {
    if (testCases.length <= 1) return;
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToast = toast.loading("Creating problem...");

    try {
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": adminSecret,
        },
        body: JSON.stringify({
          title,
          description,
          difficulty,
          testCases,
          defaultCodeJava,
          harnessJava,
          defaultCodeC,
          harnessC,
          defaultCodeCpp,
          harnessCpp,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to create problem");
      }

      toast.success("Problem created successfully!", { id: loadingToast });

      setTitle("");
      setDescription("");
      setDifficulty("easy");
      setTestCases([{ input: "", output: "" }]);
      setDefaultCodeJava("");
      setHarnessJava("");
      setDefaultCodeC("");
      setHarnessC("");
      setDefaultCodeCpp("");
      setHarnessCpp("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message, { id: loadingToast });
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/25 focus:ring-2 focus:ring-primary outline-none transition text-white";

  return (
    <div className="flex justify-center py-8 px-6 border border-white/20 bg-black/30 backdrop-blur-sm rounded-3xl text-sm">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col items-center w-full max-w-3xl space-y-6"
      >
        <Toaster position="top-center" />

        {/* Admin Secret */}
        <div className="w-full">
          <label
            htmlFor="adminSecret"
            className="block mb-2 font-semibold text-sm text-gray-300"
          >
            Admin Secret
          </label>
          <input
            id="adminSecret"
            type="password"
            value={adminSecret}
            onChange={(e) => setAdminSecret(e.target.value)}
            required
            placeholder="Matches ADMIN_SECRET env variable"
            className={inputClass}
          />
        </div>

        {/* Title */}
        <div className="w-full">
          <label htmlFor="title" className="block mb-2 font-semibold text-base">
            Title
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div className="w-full">
          <label
            htmlFor="description"
            className="block mb-2 font-semibold text-base"
          >
            Description (Markdown)
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={8}
            className={`${inputClass} font-mono`}
          />
        </div>

        {/* Difficulty */}
        <div className="w-full">
          <label
            htmlFor="difficulty"
            className="block mb-2 font-semibold text-base"
          >
            Difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className={`${inputClass} [&>option]:bg-gray-900`}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {/* Test Cases */}
        <div className="w-full">
          <label className="block mb-2 font-semibold text-base">
            Test Cases
          </label>
          <div className="space-y-3">
            {testCases.map((tc, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row gap-3 p-3 border border-white/20 rounded-2xl bg-black/20 items-center"
              >
                <textarea
                  placeholder={`Input ${index + 1}`}
                  value={tc.input}
                  onChange={(e) =>
                    handleTestCaseChange(index, "input", e.target.value)
                  }
                  rows={2}
                  className="w-full sm:w-1/2 px-3 py-2 rounded-xl bg-black/40 border border-white/20 font-mono focus:ring-2 focus:ring-primary outline-none"
                />
                <textarea
                  placeholder={`Output ${index + 1}`}
                  value={tc.output}
                  onChange={(e) =>
                    handleTestCaseChange(index, "output", e.target.value)
                  }
                  required
                  rows={2}
                  className="w-full sm:w-1/2 px-3 py-2 rounded-xl bg-black/40 border border-white/20 font-mono focus:ring-2 focus:ring-primary outline-none"
                />
                {testCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTestCase(index)}
                    className="text-red-400 hover:text-red-300 text-xs px-2 py-1"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addTestCase}
            className="mt-2 text-primary hover:underline text-sm font-medium"
          >
            + Add Test Case
          </button>
        </div>

        <hr className="border-white/15 w-full" />

        <p className="text-xs text-gray-400 w-full">
          Tip: Include <code className="text-gray-200">{"// USER_CODE"}</code>{" "}
          in each harness where the submitted solution should be injected (otherwise the user&apos;s code is prepended before the harness).
        </p>

        {/* Language-Specific Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {/* Java */}
          <div className="flex flex-col space-y-2">
            <h3 className="text-base font-semibold">Java</h3>
            <label className="text-xs text-gray-400">Default Code</label>
            <textarea
              value={defaultCodeJava}
              onChange={(e) => setDefaultCodeJava(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
            <label className="text-xs text-gray-400 pt-2">Harness Code</label>
            <textarea
              value={harnessJava}
              onChange={(e) => setHarnessJava(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
          </div>

          {/* C */}
          <div className="flex flex-col space-y-2">
            <h3 className="text-base font-semibold">C</h3>
            <label className="text-xs text-gray-400">Default Code</label>
            <textarea
              value={defaultCodeC}
              onChange={(e) => setDefaultCodeC(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
            <label className="text-xs text-gray-400 pt-2">Harness Code</label>
            <textarea
              value={harnessC}
              onChange={(e) => setHarnessC(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
          </div>

          {/* C++ */}
          <div className="flex flex-col space-y-2 md:col-span-2">
            <h3 className="text-base font-semibold">C++</h3>
            <label className="text-xs text-gray-400">Default Code</label>
            <textarea
              value={defaultCodeCpp}
              onChange={(e) => setDefaultCodeCpp(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
            <label className="text-xs text-gray-400 pt-2">Harness Code</label>
            <textarea
              value={harnessCpp}
              onChange={(e) => setHarnessCpp(e.target.value)}
              required
              rows={6}
              className={`${inputClass} font-mono text-xs`}
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-8 py-3 bg-primary rounded-xl hover:bg-primary-hover font-semibold text-white transition"
        >
          Add Problem
        </button>
      </form>
    </div>
  );
}
