import { useState, useEffect, useRef } from "react";

export default function AgricultureDashboard() {
    const [lat, setLat] = useState("30.76");
    const [lon, setLon] = useState("76.78");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState("");
    const [imageType, setImageType] = useState("");
    const [selectedCrop, setSelectedCrop] = useState("");
    const [uploadedFile, setUploadedFile] = useState(null);
    const [predictionResult, setPredictionResult] = useState(null);

    // Keep track of object URLs so we can revoke when replaced/unmounted
    const objectUrlsRef = useRef([]);

    useEffect(() => {
        return () => {
            // cleanup on unmount
            objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
            objectUrlsRef.current = [];
        };
    }, []);

    const getToken = async () => {
        try {
            const res = await fetch("http://localhost:3000/get-token", { method: "POST" });
            const data = await res.json();
            return data.access_token;
        } catch (err) {
            console.error("Frontend error fetching token:", err);
            throw new Error("Failed to fetch token from backend");
        }
    };

    const fetchPrediction = async (latitude, longitude) => {
        try {
            const res = await fetch("http://localhost:3000/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lat: latitude, lon: longitude }),
            });
            if (!res.ok) throw new Error(`Prediction API error: ${res.status}`);
            return await res.json();
        } catch (err) {
            console.error("Prediction fetch error:", err);
            throw err;
        }
    };

    const fetchImages = async () => {
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lon);

        if (
            isNaN(latitude) ||
            isNaN(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            setError("Please enter valid latitude and longitude.");
            return;
        }

        setLoading(true);
        setError("");
        setResults(null);

        try {
            const accessToken = await getToken();
            if (!accessToken) throw new Error("Could not get access token from backend");

            const bbox = [longitude - 0.005, latitude - 0.005, longitude + 0.005, latitude + 0.005];

            // True color payload
            const trueColorPayload = {
                input: {
                    bounds: { bbox, properties: { crs: "http://www.opengis.net/def/crs/OGC/1.3/CRS84" } },
                    data: [
                        {
                            type: "sentinel-2-l2a",
                            dataFilter: { timeRange: { from: "2025-08-20T00:00:00Z", to: "2025-08-21T23:59:59Z" } },
                        },
                    ],
                },
                output: { width: 512, height: 512, responses: [{ identifier: "default", format: { type: "image/jpeg" } }] },
                evalscript: `
          //VERSION=3
          function setup() {
              return {
                  input: [{ bands: ["B04", "B03", "B02"] }],
                  output: { bands: 3, sampleType: "UINT8" }
              };
          }
          function evaluatePixel(samples) {
              return [samples.B04 * 2.5, samples.B03 * 2.5, samples.B02 * 2.5];
          }
        `,
            };

            const trueColorRes = await fetch("https://services.sentinel-hub.com/api/v1/process", {
                method: "POST",
                headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
                body: JSON.stringify(trueColorPayload),
            });
            if (!trueColorRes.ok) {
                const t = await trueColorRes.text();
                throw new Error(`True Color API error: ${trueColorRes.status} - ${t}`);
            }
            const trueColorBlob = await trueColorRes.blob();
            const trueColorUrl = URL.createObjectURL(trueColorBlob);

            // NDVI payload
            const ndviPayload = {
                input: {
                    bounds: { bbox, properties: { crs: "http://www.opengis.net/def/crs/OGC/1.3/CRS84" } },
                    data: [
                        {
                            type: "sentinel-2-l2a",
                            dataFilter: { timeRange: { from: "2025-08-20T00:00:00Z", to: "2025-08-21T23:59:59Z" } },
                        },
                    ],
                },
                output: { width: 512, height: 512, responses: [{ identifier: "default", format: { type: "image/png" } }] },
                evalscript: `
          //VERSION=3
          function setup() {
            return { input: [{ bands: ["B04", "B08", "dataMask"] }], output: { bands: 4 } };
          }
          function evaluatePixel(samples) {
            const ndvi = (samples.B08 - samples.B04) / (samples.B08 + samples.B04);
            const val = Math.min(Math.max(ndvi, -1), 1);
            let r = 0, g = 0, b = 0;
            let alpha = samples.dataMask;
            if (val < 0.1) { r = 139/255; g = 69/255; b = 19/255; }
            else if (val < 0.4) { r = 1; g = 1; b = 0; }
            else { g = (val - 0.4) / 0.6; }
            return [r*255, g*255, b*255, alpha*255];
          }
        `,
            };

            const ndviRes = await fetch("https://services.sentinel-hub.com/api/v1/process", {
                method: "POST",
                headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
                body: JSON.stringify(ndviPayload),
            });
            if (!ndviRes.ok) {
                const t = await ndviRes.text();
                throw new Error(`NDVI API error: ${ndviRes.status} - ${t}`);
            }
            const ndviBlob = await ndviRes.blob();
            const ndviUrl = URL.createObjectURL(ndviBlob);

            // Save object URLs for cleanup
            objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
            objectUrlsRef.current = [trueColorUrl, ndviUrl];

            // Get prediction from backend (Node -> Python)
            const predictionData = await fetchPrediction(latitude, longitude);

            setResults({ trueColorUrl, ndviUrl, ...predictionData });
        } catch (err) {
            console.error("Error fetching data:", err);
            setError(err.message || "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    const handleUploadPredict = async () => {
        if (!imageType || !selectedCrop || !uploadedFile) {
            setError("Please select all options and upload an image.");
            return;
        }
        setError("");
        setPredictionResult(null);

        try {
            const formData = new FormData();
            formData.append("file", uploadedFile);
            formData.append("imageType", imageType);
            formData.append("crop", selectedCrop);

            const res = await fetch("http://localhost:3000/custom-predict", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error(`Custom prediction error: ${res.status}`);
            const data = await res.json();
            setPredictionResult(data);
        } catch (err) {
            console.error("Upload predict error:", err);
            setError(err.message || "Error during custom prediction");
        }
    };

    return (
        <div className="p-6 md:p-10">
            <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                {/* Header Section */}
                <div className="p-8 bg-gradient-to-r from-green-600 to-green-700 text-white text-center">
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight drop-shadow-md mb-3">
                        🌱 AI-Powered Agriculture
                    </h1>
                    <p className="text-green-200 text-base md:text-lg font-medium">
                        Proactive insights for healthier, more productive crops.
                    </p>
                </div>

                {/* Input Section */}
                <div className="p-6 md:p-10 space-y-6">
                    <p className="text-lg text-gray-700 font-medium">
                        Enter the <span className="text-green-700 font-bold">coordinates</span> of the field to analyze:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input
                            type="text"
                            value={lat}
                            onChange={(e) => setLat(e.target.value)}
                            placeholder="🌍 Latitude (e.g., 30.7)"
                            className="w-full px-5 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition duration-300 text-gray-800 shadow-sm"
                        />
                        <input
                            type="text"
                            value={lon}
                            onChange={(e) => setLon(e.target.value)}
                            placeholder="📍 Longitude (e.g., 76.8)"
                            className="w-full px-5 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition duration-300 text-gray-800 shadow-sm"
                        />
                    </div>
                    <button
                        onClick={fetchImages}
                        className="w-full px-6 py-3 bg-green-500 text-white font-bold rounded-xl shadow-lg hover:bg-green-600 hover:shadow-xl transition-all duration-300 ease-in-out transform hover:-translate-y-0.5"
                    >
                        🚀 Analyze Field
                    </button>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="p-8 text-center text-green-700 space-y-3">
                        <svg
                            className="animate-spin h-10 w-10 mx-auto text-green-600"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.3 0 0 5.3 0 12h4z"
                            />
                        </svg>
                        <p className="mt-2 text-lg font-medium">
                            Fetching satellite data & running analysis...
                        </p>
                    </div>
                )}

                {/* Results Section */}
                {results && (
                    <div className="p-6 md:p-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                            <div className="flex flex-col items-center">
                                <h2 className="text-xl font-bold mb-3 text-gray-800">
                                    🌍 True Color Image
                                </h2>
                                <img
                                    id="trueColorImage"
                                    src={results.trueColorUrl}
                                    alt="True Color Satellite Image"
                                    className="w-full h-auto rounded-xl shadow-lg border border-gray-200 hover:scale-[1.02] transition duration-300"
                                />
                            </div>
                            <div className="flex flex-col items-center">
                                <h2 className="text-xl font-bold mb-3 text-gray-800">
                                    🌿 NDVI Health Map
                                </h2>
                                <img
                                    id="ndviImage"
                                    src={results.ndviUrl}
                                    alt="NDVI Satellite Image"
                                    className="w-full h-auto rounded-xl shadow-lg border border-gray-200 hover:scale-[1.02] transition duration-300"
                                />
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-gray-100 to-gray-200 p-8 rounded-xl shadow-inner">
                            <h3 className="text-2xl font-bold mb-6 text-center text-gray-800">
                                🤖 AI-Powered Insights
                            </h3>
                            <div className="space-y-4 text-lg font-medium text-gray-700">
                                <p>
                                    <span className="font-bold">🌿 Average NDVI:</span>{" "}
                                    <span id="avgNdvi" className="text-green-700">
                                        {results.avg_ndvi}
                                    </span>
                                </p>
                                <p>
                                    <span className="font-bold">💧 Soil Moisture:</span>{" "}
                                    <span id="soilMoisture" className="text-blue-600">
                                        {results.soil_moisture}
                                    </span>
                                    %
                                </p>
                                <div
                                    id="predictionMessage"
                                    className={`px-5 py-4 rounded-xl font-bold text-center text-lg shadow-md ${results.category === "critical"
                                            ? "bg-red-100 text-red-700 border border-red-300"
                                            : results.category === "warning"
                                                ? "bg-yellow-100 text-yellow-700 border border-yellow-300"
                                                : "bg-green-100 text-green-700 border border-green-300"
                                        }`}
                                >
                                    {results.prediction}
                                </div>
                            </div>
                        </div>
                        {/* --- NEW Custom Prediction Section --- */}
                        <div className="mt-12 bg-gray-50 p-8 rounded-xl shadow-inner border border-gray-200">
                            <h3 className="text-2xl font-bold mb-6 text-center text-gray-800">
                                🌾 Custom Image Prediction
                            </h3>

                            {/* Step 1: Select Image Type */}
                            <div className="mb-6">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Select Image Type:
                                </label>
                                <select
                                    value={imageType}
                                    onChange={(e) => {
                                        setImageType(e.target.value);
                                        setSelectedCrop("");
                                        setUploadedFile(null);
                                        setPredictionResult(null);
                                    }}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500"
                                >
                                    <option value="">-- Choose --</option>
                                    <option value="hyperspectral">Hyperspectral</option>
                                    <option value="rgb">RGB</option>
                                </select>
                            </div>

                            {/* Step 2: Select Crop */}
                            {imageType && (
                                <div className="mb-6">
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Select Crop:
                                    </label>
                                    <select
                                        value={selectedCrop}
                                        onChange={(e) => setSelectedCrop(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500"
                                    >
                                        <option value="">-- Choose Crop --</option>
                                        <option value="wheat">Tomato</option>
                                        <option value="rice">Potato</option>
                                        <option value="maize">Maize</option>
                                        <option value="cotton">Cotton</option>
                                    </select>
                                </div>
                            )}

                            {/* Step 3: Upload Image */}
                            {selectedCrop && (
                                <div className="mb-6">
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Upload Image:
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            setUploadedFile(e.target.files[0]);
                                            setPredictionResult(null);
                                        }}
                                        className="w-full px-4 py-2"
                                    />
                                </div>
                            )}

                            {/* Step 4: Predict Button */}
                            {uploadedFile && (
                                <button
                                    onClick={handleUploadPredict}
                                    className="w-full px-6 py-3 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition duration-300"
                                >
                                    🔍 Predict
                                </button>
                            )}

                            {/* Prediction Result */}
                            {predictionResult && (
                                <div className="mt-6 p-6 bg-white border border-gray-200 rounded-xl shadow-md">
                                    <h4 className="text-xl font-bold mb-4 text-gray-800 text-center">
                                        🧾 Prediction Result
                                    </h4>
                                    <pre className="text-sm text-gray-700 bg-gray-100 p-4 rounded-lg overflow-x-auto">
                                        {JSON.stringify(predictionResult, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="p-6 md:p-8 bg-red-50 text-red-700 rounded-b-xl border-t border-red-200">
                        <p className="text-center font-semibold">{error}</p>
                    </div>
                )}
            </div>
        </div>

    );
}
