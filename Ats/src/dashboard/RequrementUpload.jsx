import React, { useState } from "react";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { uploadRequirement } from "../service/userApiService";




const RequrementUpload = () => {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // { type: 'success' | 'error', message: string }

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  const addFiles = (newFiles) => {
    const validFiles = newFiles.filter((file) => {
      const isValidType =
        file.type === "application/pdf" ||
        file.type === "application/msword" ||
        file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      return isValidType && isValidSize;
    });

    const filesWithId = validFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      size: (file.size / 1024).toFixed(2) + " KB",
      status: 'pending' // pending, uploading, success, error
    }));

    setFiles((prev) => [...prev, ...filesWithId]);
    setUploadStatus(null);
  };

  const removeFile = (id) => {
    setFiles(files.filter((file) => file.id !== id));
    if (files.length === 1) {
      setUploadStatus(null);
    }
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
      setUploadStatus({ type: 'error', message: 'Please upload at least one resume' });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    let successCount = 0;
    let errorCount = 0;
    const updatedFiles = [...files];

    for (let i = 0; i < updatedFiles.length; i++) {
      if (updatedFiles[i].status === 'success') {
        successCount++;
        continue;
      }

      updatedFiles[i].status = 'uploading';
      setFiles([...updatedFiles]);

      try {
        await uploadRequirement(updatedFiles[i].file);
        updatedFiles[i].status = 'success';
        successCount++;
      } catch (error) {
        updatedFiles[i].status = 'error';
        updatedFiles[i].error = error.message;
        errorCount++;
      }

      setFiles([...updatedFiles]);
    }

    setUploading(false);

    if (errorCount === 0) {
      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${successCount} file(s)!`
      });
    } else if (successCount === 0) {
      setUploadStatus({
        type: 'error',
        message: `Failed to upload all files. Please check your connection and try again.`
      });
    } else {
      setUploadStatus({
        type: 'error',
        message: `Uploaded ${successCount} file(s), but ${errorCount} failed.`
      });
    }
  };

  const getFileStatusIcon = (status) => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <FileText className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Upload Your Resume
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Upload PDF or Word documents (Max 5MB per file)
            </p>
          </div>

          {/* Upload Status Message */}
          {uploadStatus && (
            <div
              className={`mb-6 p-4 rounded-lg flex items-start ${
                uploadStatus.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
              }`}
            >
              {uploadStatus.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
              )}
              <p
                className={`text-sm ${
                  uploadStatus.type === 'success'
                    ? 'text-green-800 dark:text-green-300'
                    : 'text-red-800 dark:text-red-300'
                }`}
              >
                {uploadStatus.message}
              </p>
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
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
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
              className={`flex flex-col items-center ${uploading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-10 h-10 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                PDF, DOC, DOCX (max. 5MB each)
              </p>
            </label>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <FileText className="w-5 h-5 text-blue-500 mr-2" />
                Files ({files.length})
              </h3>
              <div className="space-y-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center justify-between rounded-lg p-4 transition-colors ${
                      file.status === 'error'
                        ? 'bg-red-50 dark:bg-red-900/20'
                        : file.status === 'success'
                        ? 'bg-green-50 dark:bg-green-900/20'
                        : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center flex-1 min-w-0">
                      {getFileStatusIcon(file.status)}
                      <div className="min-w-0 flex-1 ml-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {file.size}
                          {file.status === 'uploading' && ' - Uploading...'}
                          {file.status === 'success' && ' - Uploaded'}
                          {file.status === 'error' && ` - ${file.error}`}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      disabled={uploading && file.status === 'uploading'}
                      className="ml-4 p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-5 h-5 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8">
            <button
              onClick={handleSubmit}
              disabled={files.length === 0 || uploading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 flex items-center justify-center"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : files.length === 0 ? (
                "Upload Resume"
              ) : (
                `Upload ${files.length} File(s)`
              )}
            </button>
          </div>

          {/* Guidelines */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
              Guidelines:
            </h4>
            <ul className="text-xs text-blue-800 dark:text-blue-400 space-y-1">
              <li>• Accepted formats: PDF</li>
              <li>• Maximum file size: 5MB per file</li>
              <li>• You can upload multiple resumes</li>
              <li>• Ensure your resume is up to date</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequrementUpload;