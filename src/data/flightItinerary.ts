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

import { convertDateMessageToString, convertStringToDateMessage } from "./flightDate";
import {
  ComputeDetailedFlightEmissionsRequest,
  ComputeTypicalFlightEmissionsRequest,
  ComputeScope3DetailedFlightEmissionsRequest,
  Scope3FlightSegment,
  Scope3FlightSegment_CabinClass,
  Flight,
  Market,
} from "../api/proto/generated/travelImpactModelProto";

/** The flight itinerary URL parameter name. */
export const FLIGHT_ITINERARY_URL_PARAM = "itinerary";

/**
 * Converts the flight itinerary URL param to an object the API understands.
 * The expected format is "ZRH-LON-LH-123-20231101,MUC-NYC-BA-456-20241124".
 * The route format "ZRH-LON" is also supported.
 * Both "," and "/" are supported separators between flights and are treated equally.
 */
export function parseFlightItineraryUrlParam(
  itineraryStr: string
): ComputeDetailedFlightEmissionsRequest {
  const defaultDate = convertStringToDateMessage("");
  return {
    flights: itineraryStr
      ? itineraryStr.split(/[//,]+/).map((leg) => {
          const legBits = leg.split("-");
          return {
            origin: legBits[0] || "",
            destination: legBits[1] || "",
            operatingCarrierCode: legBits?.[2] || "",
            flightNumber: legBits?.[3] || "",
            departureDate: legBits?.[4] ? convertStringToDateMessage(legBits[4]) : defaultDate,
          } as Flight;
        })
      : [],
  };
}

export function parseScope3ItineraryUrlParam(
  itineraryStr: string
): ComputeScope3DetailedFlightEmissionsRequest {
  const defaultDate = convertStringToDateMessage("");
  return {
    modelVersion: undefined,
    flights: itineraryStr
      ? itineraryStr.split(/[//,]+/).map((leg) => {
          const legBits = leg.split("-");
          const parsedFlightNumber = parseInt(legBits?.[3]);
          const parsedCabinClass = parseInt(legBits?.[5]);
          const segment: Scope3FlightSegment = {
            origin: legBits[0] || "",
            destination: legBits[1] || "",
            departureDate: legBits?.[4] ? convertStringToDateMessage(legBits[4]) : defaultDate,
            cabinClass: !isNaN(parsedCabinClass)
              ? parsedCabinClass
              : Scope3FlightSegment_CabinClass.ECONOMY,
          };
          if (legBits?.[2]) {
            segment.carrierCode = legBits[2];
          }
          if (!isNaN(parsedFlightNumber)) {
            segment.flightNumber = parsedFlightNumber;
          }
          return segment;
        })
      : [],
  };
}

export function detailedFlightEmissionsRequestToTypicalFlightEmissionsRequest(
  flightRequest: ComputeDetailedFlightEmissionsRequest
): ComputeTypicalFlightEmissionsRequest {
  return {
    markets: flightRequest?.flights.map((flight) => {
      return { origin: flight.origin, destination: flight.destination };
    }),
  };
}

/**
 * Encodes the provided list of flights into a URL param in the format
 * "ZRH-LON-LH-123-20231101-1,MUC-NYC-BA-456-20241124".
 */
export function generateFlightItineraryUrlParam(
  itinerary: (Flight & { cabinClass?: number })[]
): string {
  return itinerary
    .map((leg) => {
      let param = [
        leg.origin || "",
        leg.destination || "",
        leg.operatingCarrierCode || "",
        leg.flightNumber || "",
        leg.departureDate ? convertDateMessageToString(leg.departureDate) : "",
      ].join("-");
      if (leg.cabinClass !== undefined) {
        param += `-${leg.cabinClass}`;
      }
      return param;
    })
    .join(",");
}

/**
 * Encodes a route itinerary to a URL parameter like "ZRH-BOS".
 */
export function generateRouteItineraryUrlParam(itinerary: Market): string {
  return [itinerary.origin || "", itinerary.destination || ""].join("-");
}
