// Copyright 2023 Google LLC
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
  ComputeDetailedFlightEmissionsRequest,
  ComputeDetailedFlightEmissionsResponse,
  ComputeTypicalFlightEmissionsRequest,
  ComputeTypicalFlightEmissionsResponse,
  ComputeScope3DetailedFlightEmissionsRequest,
  ComputeScope3DetailedFlightEmissionsResponse,
  EmissionsGramsPerPax,
} from "./proto/generated/travelImpactModelProto";
import { FirebaseApp } from "firebase/app";
import getTypicalFlightEmissionsData from "./getTypicalFlightEmissionsData";
import getDetailedFlightEmissionsData from "./getDetailedFlightEmissionsData";
import getScope3DetailedFlightEmissionsData from "./getScope3DetailedFlightEmissionsData";

function convertGramsToKilograms(value: number | undefined) {
  if (value === undefined) {
    return undefined;
  }
  return value / 1000;
}

function emissionsGramsToKilograms(emissionsGramsPerPax: EmissionsGramsPerPax | undefined) {
  if (emissionsGramsPerPax !== undefined) {
    emissionsGramsPerPax.economy = convertGramsToKilograms(emissionsGramsPerPax.economy);
    emissionsGramsPerPax.premiumEconomy = convertGramsToKilograms(
      emissionsGramsPerPax.premiumEconomy
    );
    emissionsGramsPerPax.business = convertGramsToKilograms(emissionsGramsPerPax.business);
    emissionsGramsPerPax.first = convertGramsToKilograms(emissionsGramsPerPax.first);
  }

  return emissionsGramsPerPax;
}

const travelImpactModelApi = {
  async getComputeTypicalFlightEmissions(
    request: ComputeTypicalFlightEmissionsRequest,
    app: FirebaseApp
  ): Promise<ComputeTypicalFlightEmissionsResponse> {
    const response = await getTypicalFlightEmissionsData(request, app);
    const data = ComputeTypicalFlightEmissionsResponse.fromJSON(response);

    if (data.typicalFlightEmissions !== undefined) {
      data.typicalFlightEmissions.forEach((emissions) => {
        emissions.emissionsGramsPerPax = emissionsGramsToKilograms(emissions.emissionsGramsPerPax);
      });
    }
    return data;
  },
  async getComputeDetailedFlightEmissions(
    request: ComputeDetailedFlightEmissionsRequest,
    app: FirebaseApp
  ): Promise<ComputeDetailedFlightEmissionsResponse> {
    const response = await getDetailedFlightEmissionsData(request, app);
    const data = ComputeDetailedFlightEmissionsResponse.fromJSON(response);

    if (data.flightsWithDetailedEmissions !== undefined) {
      data.flightsWithDetailedEmissions.forEach((flight) => {
        if (flight.flightEmissionsDetails !== undefined) {
          flight.flightEmissionsDetails.emissionsGramsPerPax = emissionsGramsToKilograms(
            flight.flightEmissionsDetails.emissionsGramsPerPax
          );
          if (flight.flightEmissionsDetails.emissionsBreakdown !== undefined) {
            flight.flightEmissionsDetails.emissionsBreakdown.ttwEmissionsGramsPerPax =
              emissionsGramsToKilograms(
                flight.flightEmissionsDetails.emissionsBreakdown?.ttwEmissionsGramsPerPax
              );
            flight.flightEmissionsDetails.emissionsBreakdown.wttEmissionsGramsPerPax =
              emissionsGramsToKilograms(
                flight.flightEmissionsDetails.emissionsBreakdown?.wttEmissionsGramsPerPax
              );
          }
        }
      });
    }

    return data;
  },
  async getComputeScope3DetailedFlightEmissions(
    request: ComputeScope3DetailedFlightEmissionsRequest,
    app: FirebaseApp
  ): Promise<ComputeScope3DetailedFlightEmissionsResponse> {
    const response = await getScope3DetailedFlightEmissionsData(request, app);
    const data = ComputeScope3DetailedFlightEmissionsResponse.fromJSON(response);

    if (data.flightsDetailedEmissions !== undefined) {
      data.flightsDetailedEmissions.forEach((flight) => {
        if (flight.flightEmissions !== undefined) {
          flight.flightEmissions.wtwEmissionsGramsPerPax = convertGramsToKilograms(
            flight.flightEmissions.wtwEmissionsGramsPerPax
          );
          flight.flightEmissions.wttEmissionsGramsPerPax = convertGramsToKilograms(
            flight.flightEmissions.wttEmissionsGramsPerPax
          );
          flight.flightEmissions.ttwEmissionsGramsPerPax = convertGramsToKilograms(
            flight.flightEmissions.ttwEmissionsGramsPerPax
          );
        }
      });
    }

    return data;
  },
};

export default travelImpactModelApi;
