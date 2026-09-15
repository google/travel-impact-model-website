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

import { Typography } from "@mui/material";
import {
  ComputeScope3DetailedFlightEmissionsResponse,
  Scope3FlightSegment_CabinClass,
  Scope3FlightEmissions_Scope3DataType,
} from "../api/proto/generated/travelImpactModelProto";
import Table, { TableData } from "./Table";
import Link from "./Link";
import "./PassengerLevelTable.scss";
import "./Scope3PassengerLevelTable.scss";

function formatCabinClass(cabinClass: Scope3FlightSegment_CabinClass | undefined) {
  switch (cabinClass) {
    case Scope3FlightSegment_CabinClass.ECONOMY:
      return "Economy";
    case Scope3FlightSegment_CabinClass.PREMIUM_ECONOMY:
      return "Premium Economy";
    case Scope3FlightSegment_CabinClass.BUSINESS:
      return "Business";
    case Scope3FlightSegment_CabinClass.FIRST:
      return "First";
    case Scope3FlightSegment_CabinClass.CABIN_CLASS_UNSPECIFIED:
    case Scope3FlightSegment_CabinClass.UNRECOGNIZED:
    default:
      return "Economy";
  }
}

function formatValue(value: number | undefined) {
  return value !== undefined ? (Math.round(value * 10) / 10).toFixed(1) : "XX";
}

function formatEmissionsRow(
  name: string | React.JSX.Element,
  value: number | undefined,
  description: string | React.JSX.Element
): (string | React.JSX.Element)[] {
  const info = (
    <div className="passenger-level-table-container">
      <Typography className="emission-name" variant="subtitle1" component="div">
        {name}
      </Typography>
      {description && (
        <Typography className="emission-description" variant="caption" component="div">
          {description}
        </Typography>
      )}
    </div>
  );
  return [info, formatValue(value)];
}

type Props = {
  scope3EmissionsData: ComputeScope3DetailedFlightEmissionsResponse;
};

function Scope3PassengerLevelTable({ scope3EmissionsData }: Props) {
  const flightDetailedEmissions = scope3EmissionsData.flightsDetailedEmissions[0];
  const emissions = flightDetailedEmissions?.flightEmissions;
  const cabinClass = emissions?.flight?.cabinClass;

  if (!emissions) return null;

  const source = emissions.source;
  const isTypical = source === Scope3FlightEmissions_Scope3DataType.TYPICAL_FLIGHT_EMISSIONS;

  let title = "Flight-specific emissions (Tier 1)";
  if (isTypical) title = "Typical emissions (Tier 2)";

  const tableData: TableData = {
    headers: ["Emission Type", formatCabinClass(cabinClass)],
    rows: [
      {
        cells: formatEmissionsRow(
          "Well-to-Wake",
          emissions.wtwEmissionsGramsPerPax,
          "The sum of Well-to-Tank and Tank-to-Wake emissions."
        ),
        indented: false,
      },
      {
        cells: formatEmissionsRow(
          "Tank-to-Wake",
          emissions.ttwEmissionsGramsPerPax,
          "Emissions produced by burning jet fuel during takeoff, flight, and landing of an aircraft."
        ),
        indented: true,
      },
      {
        cells: formatEmissionsRow(
          "Well-to-Tank",
          emissions.wttEmissionsGramsPerPax,
          "Emissions generated during the production, processing, handling, and delivery of jet fuel."
        ),
        indented: true,
      },
    ],
  };

  return (
    <div className="passenger-level-table-container">
      <Typography variant="h4" component="h2">
        {title}
      </Typography>
      <Typography variant="subtitle1" component="h3" sx={{ mt: 1, mb: 2 }}>
        Our full Scope 3 Flight methodology is detailed on{" "}
        <Link
          text="GitHub"
          href="https://github.com/google/travel-impact-model/blob/main/projects/scope3_cat6_flight_emissions.md"
        />
        . The emissions values below are the fuel burn impact in kg CO2e per passenger.
      </Typography>
      <Table
        ariaLabel="Estimated Scope 3 Emissions Per Passenger table"
        data={tableData}
        includesTotal={false}
        className="scope3-table"
      />
    </div>
  );
}

export default Scope3PassengerLevelTable;
