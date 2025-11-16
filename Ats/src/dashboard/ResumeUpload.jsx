import React, { useState } from "react";
import { Upload, FileText, X, CheckCircle, Plus, AlertCircle, Loader2 } from "lucide-react";
import { uploadResume } from "../service/userApiService";

const ResumeUpload = () => {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  const addFiles = (newFiles) => {
    setError("");
    setUploadResults([]);
    
    const validFiles = [];
    const invalidFiles = [];

    newFiles.forEach(file => {
      const isValidType = file.type === "application/pdf" || 
                          file.type === "application/msword" || 
                          file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB

      if (!isValidType) {
        invalidFiles.push(`${file.name} - Invalid file type`);
      } else if (!isValidSize) {
        invalidFiles.push(`${file.name} - File too large (max 5MB)`);
      } else {
        validFiles.push(file);
      }
    });

    if (invalidFiles.length > 0) {
      setError(invalidFiles.join(", "));
    }

    const filesWithId = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      size: file.size > 1024 * 1024 
        ? (file.size / (1024 * 1024)).toFixed(2) + " MB"
        : (file.size / 1024).toFixed(2) + " KB",
      uploadedAt: new Date().toLocaleTimeString(),
      status: 'pending'
    }));

    setFiles(prev => [...prev, ...filesWithId]);
  };

  const removeFile = (id) => {
    setFiles(files.filter(file => file.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
    setError("");
    setUploadResults([]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleSubmit = async () => {
    if (files.length === 0) {
      setError("Please upload at least one resume");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // Extract just the File objects
      const fileObjects = files.map(f => f.file);
      
      // Update all files to uploading status
      setFiles(prev => prev.map(f => ({ ...f, status: 'uploading' })));

      // Upload all files at once
      const response = await uploadResume(fileObjects);
      
      // Update all files to success status
      setFiles(prev => prev.map(f => ({ ...f, status: 'success' })));

      setUploadResults([{
        status: 'success',
        message: response.message || `Successfully uploaded ${files.length} file(s)`
      }]);

      alert(`Successfully uploaded ${files.length} file(s)!`);
      
      // Optional: Clear files after successful upload
      // setTimeout(() => setFiles([]), 2000);
      
    } catch (err) {
      // Update all files to error status
      setFiles(prev => prev.map(f => ({ ...f, status: 'error' })));
      
      const errorMessage = err.message || 'Upload failed';
      setError(errorMessage);
      setUploadResults([{
        status: 'error',
        message: errorMessage
      }]);
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <X className="w-5 h-5 text-red-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Upload Multiple Resumes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              You can upload multiple PDF or Word documents at once
            </p>
            <div className="inline-flex items-center mt-3 px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full">
              <Plus className="w-4 h-4 text-green-600 dark:text-green-400 mr-2" />
              <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                Multiple File Upload Enabled
              </span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Upload Results */}
          {uploadResults.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Upload Results:
              </h4>
              <div className="space-y-2">
                {uploadResults.map((result, index) => (
                  <div key={index} className="flex items-start text-sm">
                    {result.status === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-4 h-4 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                    )}
                    <span className={result.status === 'success' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                      {result.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Drag and Drop Area */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
              dragActive
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-105"
                : "border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500"
            }`}
          >
            <input
              type="file"
              id="resume-upload"
              multiple
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />
            <label
              htmlFor="resume-upload"
              className={`${uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} flex flex-col items-center`}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mb-4 relative">
                <FileText className="w-10 h-10 text-blue-500 dark:text-blue-400" />
                <div className="absolute -top-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <Plus className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Drop Multiple Files Here
              </p>
              <p className="text-base text-gray-600 dark:text-gray-400 mb-3">
                or click to browse and select multiple files
              </p>
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                  PDF
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                  DOC
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                  DOCX
                </span>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
                Max 5MB per file • Hold Ctrl/Cmd to select multiple files
              </p>
            </label>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  Files ({files.length})
                </h3>
                <button
                  onClick={clearAll}
                  disabled={uploading}
                  className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {files.map((file, index) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center flex-1 min-w-0">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                        <span className="text-white font-bold text-sm">{index + 1}</span>
                      </div>
                      {getStatusIcon(file.status)}
                      <div className="min-w-0 flex-1 ml-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {file.size} • {file.status === 'uploading' ? 'Uploading...' : 
                           file.status === 'success' ? 'Uploaded successfully' :
                           file.status === 'error' ? 'Upload failed' :
                           `Added at ${file.uploadedAt}`}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      disabled={uploading}
                      className="ml-4 p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Remove file"
                    >
                      <X className="w-5 h-5 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add More Files Button */}
              <label
                htmlFor="resume-upload"
                className={`mt-4 flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg ${
                  uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                } transition-colors`}
              >
                <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Add More Files
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8">
            <button
              onClick={handleSubmit}
              disabled={files.length === 0 || uploading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-all disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 shadow-lg disabled:shadow-none flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  {files.length === 0 
                    ? "Upload Resumes" 
                    : `Submit ${files.length} Resume${files.length > 1 ? 's' : ''}`
                  }
                </>
              )}
            </button>
          </div>

          {/* Guidelines */}
          <div className="mt-6 p-5 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              Multiple File Upload Guidelines:
            </h4>
            <ul className="text-xs text-blue-800 dark:text-blue-400 space-y-2">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Upload as many resumes as you need in one go</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Accepted formats: PDF, DOC, DOCX</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Maximum file size: 5MB per individual file</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Hold Ctrl (Windows) or Cmd (Mac) to select multiple files at once</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>You can also drag and drop multiple files together</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;