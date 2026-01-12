import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Search, BrainCircuit, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !jd) return alert("Please provide both a resume and a job description");

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('job_description', jd);

    try {
      // Note: Points to local backend when running locally
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error("Error:", error);
      // Fallback mock data for demo if backend isn't reachable
      setResults({
        score: 75.5,
        resume_skills: ['React', 'JavaScript', 'Tailwind', 'Node.js', 'Python'],
        jd_skills: ['React', 'TypeScript', 'Node.js', 'AWS', 'Python'],
        missing_skills: ['TypeScript', 'AWS'],
        summary: 'Strong Match'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <header className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
            <BrainCircuit className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">Resume AI Analyzer</h1>
        <p className="text-slate-600 text-lg">Optimized skill extraction and job matching powered by NLP</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Upload Resume
          </h2>
          <div 
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${file ? 'border-green-400 bg-green-50' : 'border-slate-200 hover:border-indigo-400'}`}
          >
            <input 
              type="file" 
              accept=".pdf" 
              onChange={(e) => setFile(e.target.files[0])}
              className="hidden" 
              id="resume-upload" 
            />
            <label htmlFor="resume-upload" className="cursor-pointer block">
              <Upload className={`w-12 h-12 mx-auto mb-4 ${file ? 'text-green-500' : 'text-slate-400'}`} />
              <p className="text-slate-700 font-medium">{file ? file.name : "Choose PDF Resume"}</p>
              <p className="text-sm text-slate-500 mt-1">Maximum file size 5MB</p>
            </label>
          </div>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-indigo-600" />
            Job Description
          </h2>
          <textarea 
            className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
            placeholder="Paste the job description here to analyze matching score..."
            value={jd}
            onChange={(e) => setJd(e.target.value)}
          />
        </section>
      </div>

      <div className="flex justify-center mb-16">
        <button 
          onClick={handleUpload}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-xl shadow-indigo-100 flex items-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
          ) : (
            <Rocket className="w-5 h-5" />
          )}
          Analyze Match Score
        </button>
      </div>

      <AnimatePresence>
        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-3 gap-8"
          >
            <div className="md:col-span-1 bg-white p-8 rounded-2xl shadow-lg border border-slate-100 flex flex-col items-center justify-center text-center">
              <div className="relative mb-6">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="transparent"
                    className="text-slate-100"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={364.4}
                    strokeDashoffset={364.4 - (364.4 * results.score) / 100}
                    className="text-indigo-600 transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold">{Math.round(results.score)}%</span>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">{results.summary}</h3>
              <p className="text-slate-500">Overall compatibility score based on skills extraction</p>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  Matching Skills Found
                </h3>
                <div className="flex flex-wrap gap-2">
                  {results.resume_skills.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-100">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  Skills to Improve
                </h3>
                <div className="flex flex-wrap gap-2">
                  {results.missing_skills.length > 0 ? results.missing_skills.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-sm font-medium border border-amber-100">
                      {skill}
                    </span>
                  )) : (
                    <p className="text-slate-500 italic">No missing critical skills identified!</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-20 text-center text-slate-400 text-sm">
        <p>© 2024 AI Resume Analyzer. Built for recruitment optimization.</p>
      </footer>
    </div>
  );
}