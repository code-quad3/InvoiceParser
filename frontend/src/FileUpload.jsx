import { useState } from "react";
import axios from "axios";
import { Upload, X } from "lucide-react";

function FileUpload({ onUploadComplete }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [visible, setVisible] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const resetState = () => {
    setProgress(0);
    setStatus("");
    setIsUploading(false);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      alert("Only PDF, JPG, PNG allowed!");
      e.target.value = null;
      return;
    }

    setIsUploading(true);
    setStatus("Uploading...");
    setProgress(0);

    const chunkSize = 1024 * 1024; // 1 MB
    let uploaded = 0;

    try {
      let finalResponse = null;

      for (let start = 0; start < file.size; start += chunkSize) {
        const chunk = file.slice(start, start + chunkSize);
        const isLast = start + chunkSize >= file.size;

        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/upload`,
          chunk,
          {
            headers: {
              "Content-Type": "application/octet-stream",
              "x-file-name": file.name,
              "x-last-chunk": isLast,
            },
            onUploadProgress: (event) => {
              if (event.lengthComputable) {
                const totalUploaded = uploaded + event.loaded;
                setProgress(Math.round((totalUploaded / file.size) * 100));
              }
            },
          }
        );

        if (isLast) {
          finalResponse = response.data;
        }

        uploaded += chunk.size;
      }

      setStatus("Processing...");

      // Simulate backend processing time if needed
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setStatus("Upload complete ✅");

      if (finalResponse && onUploadComplete) {
        console.log(finalResponse);
        onUploadComplete(finalResponse.data);
      }
    } catch (err) {
      console.error(err);
      setStatus("Upload failed ❌");
      e.target.value = null;
    } finally {
      setIsUploading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="relative p-6 bg-white rounded-3xl shadow-lg w-full max-w-sm mx-auto flex flex-col items-center">
      {status === "Upload complete ✅" && (
        <button
          className="absolute top-4 right-0 text-gray-400 hover:text-gray-600 transition"
          onClick={() => setVisible(false)}
        >
          <X size={18} />
        </button>
      )}

      <div className="flex flex-col items-center gap-6 w-full">
        <h2 className="text-xl font-semibold text-gray-800 mt-9">
          Upload Your Invoice
        </h2>
        <p className="text-sm text-gray-500">
          PDF, JPG, and PNG files are accepted.
        </p>

        <label
          className={`cursor-pointer flex items-center gap-2 px-6 py-3 rounded-xl transition shadow-md ${
            isUploading
              ? "bg-gray-400 text-gray-700 cursor-not-allowed"
              : "bg-black text-white hover:bg-gray-800"
          }`}
        >
          <Upload size={20} /> Select File
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
            key={status} // Force re-render and reset the input
          />
        </label>

        {/* This is the key change: progress bar and status are only shown
        if the status is "Uploading..." */}
        {status === "Uploading..." && progress > 0 && (
          <>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden mt-4">
              <div
                className="bg-green-500 h-2.5 transition-all duration-300 ease-in-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm mt-2">{status}</p>
          </>
        )}

        {/* Show other statuses independently */}
        {status === "Processing..." && (
            <p className="text-sm mt-2">{status}</p>
        )}
        {status === "Upload complete ✅" && (
            <p className="text-sm mt-2">{status}</p>
        )}
        {status === "Upload failed ❌" && (
          <>
            <p className="text-sm mt-2">{status}</p>
            <button
              className="mt-2 px-4 py-2 text-sm text-red-600 border border-red-600 rounded-md hover:bg-red-50"
              onClick={resetState}
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default FileUpload;