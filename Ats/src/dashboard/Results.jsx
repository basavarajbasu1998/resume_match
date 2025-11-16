import React, { useState, useEffect } from "react";
import {
  FileText,
  TrendingUp,
  Award,
  RefreshCw,
  AlertCircle,
  Loader2,
  Download,
  Eye,
  RotateCcw,
} from "lucide-react";
import {
  getAnalysisResults,
  resetSystem,
  // viewResume, downloadBlob, openBlobInNewTab
} from "../service/userApiService";

const Results = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewingResume, setViewingResume] = useState(null);
  const [downloadingResume, setDownloadingResume] = useState(null);

  const fetchResults = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAnalysisResults();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // const handleViewResume = async (resumeName) => {
  //   setViewingResume(resumeName);
  //   try {
  //     const blob = await viewResume(resumeName);
  //     openBlobInNewTab(blob);
  //   } catch (error) {
  //     alert(`Error viewing resume: ${error.message}`);
  //   } finally {
  //     setViewingResume(null);
  //   }
  // };

  // const handleDownloadResume = async (resumeName) => {
  //   setDownloadingResume(resumeName);
  //   try {
  //     const blob = await viewResume(resumeName);
  //     downloadBlob(blob, resumeName);
  //   } catch (error) {
  //     alert(`Error downloading resume: ${error.message}`);
  //   } finally {
  //     setDownloadingResume(null);
  //   }
  // };

  useEffect(() => {
    fetchResults();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600 bg-green-100 border-green-200";
    if (score >= 75) return "text-blue-600 bg-blue-100 border-blue-200";
    if (score >= 60) return "text-yellow-600 bg-yellow-100 border-yellow-200";
    return "text-red-600 bg-red-100 border-red-200";
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 90) return "bg-green-500";
    if (score >= 75) return "bg-blue-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-lg shadow-sm">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">Analyzing resumes...</p>
        <p className="text-sm text-gray-500 mt-2">
          This may take a few moments
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-lg shadow-sm p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md w-full">
          <div className="flex items-start">
            <AlertCircle className="w-6 h-6 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Error Loading Results
              </h3>
              <p className="text-sm text-red-700 mb-4">{error}</p>
              <button
                onClick={fetchResults}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.total_resumes === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-lg shadow-sm p-8">
        <FileText className="w-16 h-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No Results Yet
        </h3>
        <p className="text-gray-500 text-center max-w-md mb-6">
          Upload resumes and requirements to see the analysis results here.
        </p>
        <button
          onClick={fetchResults}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Check Again
        </button>
      </div>
    );
  }

  const sortedResults = [...data.results].sort(
    (a, b) => b.match_score - a.match_score
  );
  const topScore = sortedResults[0]?.match_score || 0;
  const avgScore = (
    data.results.reduce((sum, r) => sum + r.match_score, 0) /
    data.results.length
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Resume Analysis Results
            </h2>
            <p className="text-gray-600 mt-1">Ranked by match score</p>
          </div>
          <button
            onClick={async () => {
              try {
                await resetSystem();
                fetchResults();
              } catch (error) {
                console.error("Reset failed:", error);
              }
            }}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 font-medium mb-1">
                  Total Resumes
                </p>
                <p className="text-3xl font-bold text-blue-900">
                  {data.total_resumes}
                </p>
              </div>
              <FileText className="w-10 h-10 text-blue-600 opacity-70" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700 font-medium mb-1">
                  Top Score
                </p>
                <p className="text-3xl font-bold text-green-900">{topScore}%</p>
              </div>
              <Award className="w-10 h-10 text-green-600 opacity-70" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-700 font-medium mb-1">
                  Average Score
                </p>
                <p className="text-3xl font-bold text-purple-900">
                  {avgScore}%
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-purple-600 opacity-70" />
            </div>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Resume Rankings
        </h3>
        <div className="space-y-3">
          {sortedResults.map((result, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 transition-all hover:shadow-md ${getScoreColor(
                result.match_score
              )}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center flex-1 min-w-0">
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-current shadow-sm">
                      <span className="text-lg font-bold">#{index + 1}</span>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="text-base font-semibold truncate">
                        {result.resume_name}
                      </h4>
                      {index === 0 && (
                        <span className="flex-shrink-0 px-2 py-1 bg-yellow-100 border border-yellow-300 text-yellow-800 text-xs font-bold rounded-full flex items-center">
                          <Award className="w-3 h-3 mr-1" />
                          Best Match
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="font-medium">
                        Match Score: {result.match_score}%
                      </span>
                      <div className="flex-1 max-w-xs">
                        <div className="bg-white rounded-full h-2 overflow-hidden border border-current">
                          <div
                            className={`h-full ${getScoreBadgeColor(
                              result.match_score
                            )} transition-all duration-500`}
                            style={{ width: `${result.match_score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleViewResume(result.resume_name)}
                    disabled={viewingResume === result.resume_name}
                    className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="View Resume"
                  >
                    {viewingResume === result.resume_name ? (
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    ) : (
                      <Eye className="w-5 h-5 text-blue-600" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDownloadResume(result.resume_name)}
                    disabled={downloadingResume === result.resume_name}
                    className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Download Resume"
                  >
                    {downloadingResume === result.resume_name ? (
                      <Loader2 className="w-5 h-5 text-green-600 animate-spin" />
                    ) : (
                      <Download className="w-5 h-5 text-green-600" />
                    )}
                  </button>
                  <div
                    className={`px-4 py-2 rounded-lg font-bold text-2xl ${getScoreBadgeColor(
                      result.match_score
                    )} text-white shadow-md`}
                  >
                    {result.match_score}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Score Legend
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span className="text-gray-600">90-100: Excellent</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-gray-600">75-89: Good</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
            <span className="text-gray-600">60-74: Fair</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span className="text-gray-600">Below 60: Poor</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;
