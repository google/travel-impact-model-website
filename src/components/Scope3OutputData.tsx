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
import { ComputeScope3DetailedFlightEmissionsResponse } from "../api/proto/generated/travelImpactModelProto";
import "./RouteOutputData.scss";
import EmissionsProvenance from "./EmissionsProvenance";
import Scope3PassengerLevelTable from "./Scope3PassengerLevelTable";

type Props = {
  scope3EmissionsData: ComputeScope3DetailedFlightEmissionsResponse;
};

function Scope3OutputData({ scope3EmissionsData }: Props) {
  if (scope3EmissionsData.flightsDetailedEmissions.length == 0) {
    return (
      <div className="output-error-container" role="alert" aria-live="polite" aria-atomic="true">
        <div className="output-field-error">
          <div className="output-field-error-text">
            <Typography variant="body1" component="div">
              We could not find this flight for Scope 3.&nbsp;
            </Typography>
            <Typography variant="body1" component="div">
              Please check the flight info and try again.
            </Typography>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="output-data-container" aria-live="polite" aria-atomic="true">
        <div className="output-field-section">
          <Scope3PassengerLevelTable scope3EmissionsData={scope3EmissionsData} />
        </div>
        {scope3EmissionsData && (
          <div className="output-field-section">
            <EmissionsProvenance scope3EmissionsData={scope3EmissionsData} />
          </div>
        )}
      </div>
    );
  }
}

export default Scope3OutputData;
