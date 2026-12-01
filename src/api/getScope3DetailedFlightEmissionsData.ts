// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import {
  ComputeScope3DetailedFlightEmissionsRequest,
  ComputeScope3DetailedFlightEmissionsResponse,
} from "./proto/generated/travelImpactModelProto";
import { FirebaseApp } from "firebase/app";
import { getFunctions, httpsCallable } from "firebase/functions";
import fakeScope3DetailedFlightEmissionsData from "./proto/fakeScope3DetailedFlightEmissionsApiResponse.json";
import axios from "axios";

async function getScope3DetailedFlightEmissionsData(
  request: ComputeScope3DetailedFlightEmissionsRequest,
  app: FirebaseApp
): Promise<ComputeScope3DetailedFlightEmissionsResponse> {
  if (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_KEY) {
    // Get data from user input API URL. Set `VITE_API_URL=<url> VITE_API_KEY=<api key> npm start`.
    const response = await axios.post(import.meta.env.VITE_API_URL, request, {
      headers: {
        "Content-Type": "application/json",
      },
      params: {
        key: import.meta.env.VITE_API_KEY,
      },
    });
    if (response?.data) {
      return response.data;
    }
  } else if (import.meta.env.VITE_FAKE_API_DATA) {
    // Get data from fake data. Set `VITE_FAKE_API_DATA=true npm start`.
    return ComputeScope3DetailedFlightEmissionsResponse.fromJSON(
      fakeScope3DetailedFlightEmissionsData
    );
  } else {
    const functions = getFunctions(app);
    const ComputeScope3DetailedFlightEmissions = httpsCallable(
      functions,
      "computeScope3DetailedFlightEmissions"
    );
    const apiResponse: ComputeScope3DetailedFlightEmissionsResponse =
      await ComputeScope3DetailedFlightEmissions({
        data: request,
      })
        .then((response) => ComputeScope3DetailedFlightEmissionsResponse.fromJSON(response.data))
        .catch((error) => {
          console.warn(error);
          return { flightsDetailedEmissions: [], modelVersion: undefined };
        });

    if (
      apiResponse?.flightsDetailedEmissions?.length != 0 &&
      apiResponse?.flightsDetailedEmissions?.[0].flightEmissions?.wtwEmissionsGramsPerPax !==
        undefined
    ) {
      // Requests are for single leg flights and therefore, we only care about the first element.
      apiResponse.flightsDetailedEmissions = [apiResponse.flightsDetailedEmissions![0]];
      return apiResponse;
    }
  }
  return { flightsDetailedEmissions: [], modelVersion: undefined };
}

export default getScope3DetailedFlightEmissionsData;
