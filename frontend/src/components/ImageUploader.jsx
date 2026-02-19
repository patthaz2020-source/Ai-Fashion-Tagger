import { useState } from "react";

export default function ImageUploader({ onPredict, loading }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFile = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handleSubmit = () => {
    if (file && !loading) {
      onPredict(file);
    }
  };

  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Upload fashion image</h3>

      {/* Drop zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center"
      >
        {!preview ? (
          <>
            <p className="text-sm text-gray-600">
              Drag & drop an image here or click to select
            </p>

            <label className="mt-3 cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-sm text-white">
              Select image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </label>
          </>
        ) : (
          <>
            <img
              src={preview}
              alt="Preview"
              className="mb-4 max-h-64 rounded-lg object-contain"
            />

            <p className="text-sm text-gray-700">
              <strong>{file.name}</strong> ·{" "}
              {(file.size / 1024).toFixed(1)} KB
            </p>

            <div className="mt-4 flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="rounded-lg bg-gray-900 px-5 py-2 text-sm text-white disabled:opacity-50"
              >
                {loading ? "Analyzing…" : "Predict tags"}
              </button>

              <button
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                }}
                className="rounded-lg border px-5 py-2 text-sm"
              >
                Replace image
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
