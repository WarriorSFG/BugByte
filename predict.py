# predict.py
import sys
import json
import requests
import numpy as np
import rasterio
from io import BytesIO

CLIENT_ID = "06884164-bc26-45e2-a19a-f6016333ddfd"
CLIENT_SECRET = "7PcfiItuKCTwJ3OXwkvyRkWwv6EnvpP6"
TOKEN_URL = "https://services.sentinel-hub.com/oauth/token"
PROCESS_URL = "https://services.sentinel-hub.com/api/v1/process"

NDVI_EVALSCRIPT = """
//VERSION=3
function setup() {
  return {
    input: ["B04", "B08", "dataMask"],
    output: { id: "ndvi", bands: 1, sampleType: "FLOAT32" }
  };
}
function evaluatePixel(s) {
  let ndvi = (s.B08 - s.B04) / (s.B08 + s.B04);
  return [ndvi];
}
"""

def get_access_token():
    r = requests.post(TOKEN_URL, data={
        "grant_type": "client_credentials",
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET
    })
    r.raise_for_status()
    return r.json()["access_token"]

def main():
    # Read stdin from Node
    data = json.loads(sys.stdin.read())
    lat = float(data["lat"])
    lon = float(data["lon"])

    token = get_access_token()

    bbox = [lon - 0.005, lat - 0.005, lon + 0.005, lat + 0.005]

    payload = {
        "input": {
            "bounds": {"bbox": bbox, "properties": {"crs": "http://www.opengis.net/def/crs/OGC/1.3/CRS84"}},
            "data": [
                {"type": "sentinel-2-l2a", "dataFilter": {"timeRange": {"from": "2025-08-20T00:00:00Z", "to": "2025-08-21T23:59:59Z"}}}
            ],
        },
        "output": {
            "width": 256,
            "height": 256,
            "responses": [{"identifier": "ndvi", "format": {"type": "image/tiff"}}],
        },
        "evalscript": NDVI_EVALSCRIPT,
    }

    r = requests.post(PROCESS_URL, headers={"Authorization": f"Bearer {token}"}, json=payload)
    r.raise_for_status()

    with rasterio.open(BytesIO(r.content)) as dataset:
        arr = dataset.read(1).astype(np.float32)
        arr = arr[arr != dataset.nodata]
        avg_ndvi = float(np.nanmean(arr))

    # Fake soil moisture for now
    soil_moisture = 15

    if avg_ndvi < 0.3:
        status = "Severe stress detected. Likely due to bare soil or water."
        category = "critical"
    elif avg_ndvi < 0.6 and soil_moisture < 20:
        status = "High risk of drought stress. Immediate action needed."
        category = "warning"
    else:
        status = "Crops are healthy and thriving."
        category = "healthy"

    output = {
        "avg_ndvi": round(avg_ndvi, 3),
        "soil_moisture": soil_moisture,
        "prediction": status,
        "category": category,
    }

    print(json.dumps(output))

if __name__ == "__main__":
    main()
