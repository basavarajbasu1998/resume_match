import React, { useState } from "react";
import RequrementUpload from "./RequrementUpload";
import ResumeUpload from "./ResumeUpload";
import Results from "./Results";

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "upload", label: "Upload" },
    { id: "requirement", label: "Requirement" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "upload":
        return <ResumeUpload />;
      case "requirement":
        return <RequrementUpload />;
      case "overview": 
        return <Results />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <div className="flex border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-6 text-sm font-medium border-b-2 transition-all duration-300 ${
              activeTab === tab.id
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-600 hover:text-indigo-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-lg bg-gray-50 p-4 min-h-[300px] shadow-sm">
        {renderContent()}
      </div>
    </div>
  );
};

export default DashboardPage;





