import { useState } from "react";

export default function UploadBox({ title, subtitle, buttonText, onSubmit, loading }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [text, setText] = useState("");

  const handleFile = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm text-gray-600">{subtitle}</p> : null}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-5">
        <div className="md:col-span-3 rounded-2xl border bg-gray-50 p-5">
          {!preview ? (
            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer py-10">
              <div className="text-sm text-gray-600">Click to select an image</div>
              <div className="text-xs text-gray-500">JPG / PNG / WEBP</div>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
              <div className="mt-2 rounded-xl bg-black px-4 py-2 text-white text-sm">
                Choose Image
              </div>
            </label>
          ) : (
            <div>
              <img src={preview} alt="Preview" className="w-full rounded-2xl object-contain max-h-64" />
              <div className="mt-3 flex items-center justify-between">
                <div className="text-xs text-gray-600 truncate">{file?.name}</div>
                <button
                  className="text-xs underline"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                >
                  Replace
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-2 rounded-2xl border p-5">
          <label className="text-sm font-medium">Title (optional)</label>
          <input
            className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
            placeholder="e.g., Summer Casual Drop"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button
            disabled={!file || loading}
            onClick={() => onSubmit?.(file, text)}
            className="mt-4 w-full rounded-xl bg-black py-2.5 text-white text-sm font-semibold disabled:opacity-60"
          >
            {loading ? "Processing..." : buttonText}
          </button>

          <p className="mt-2 text-xs text-gray-500">
            The system will auto-tag the image using your model.
          </p>
        </div>
      </div>
    </div>
  );
}
