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

import { Box, Button } from "@mui/material";
import { useEffect, useState } from "react";
import {
  ComputeScope3DetailedFlightEmissionsRequest,
  Scope3FlightSegment,
} from "../api/proto/generated/travelImpactModelProto";
import {
  getCarrierCodeHelperText,
  getDateHelperText,
  getDestinationHelperText,
  getFlightNumberHelperText,
  getOriginHelperText,
} from "../data/flightInputValidation";
import "./FlightCalculatorForm.scss";
import Scope3Input from "./Scope3Input";

interface Scope3CalculatorFormProp {
  request: ComputeScope3DetailedFlightEmissionsRequest;
  onSubmit: (arg: Map<number, Scope3FlightSegment>) => void;
}

function isScope3LegValid(leg: Scope3FlightSegment | undefined): boolean {
  if (!leg) return false;
  return (
    !!leg.origin &&
    !getOriginHelperText(leg.origin) &&
    !!leg.destination &&
    !getDestinationHelperText(leg.destination) &&
    (!leg.carrierCode || !getCarrierCodeHelperText(leg.carrierCode)) &&
    (!leg.flightNumber || !getFlightNumberHelperText(leg.flightNumber.toString())) &&
    !!leg.departureDate &&
    !getDateHelperText(leg.departureDate, /*scope3=*/ true)
  );
}

function Scope3CalculatorForm({ request, onSubmit }: Scope3CalculatorFormProp) {
  const initialValidity = new Map(
    request.flights.length > 0
      ? request.flights.map((leg, idx) => [idx, isScope3LegValid(leg)])
      : [[0, false]]
  );
  const [inputRowsValid, setInputRowsValid] = useState(initialValidity);
  const [inputRowFlightLegs, setInputRowFlightLegs] = useState(
    new Map(request.flights.map((el, index) => [index, el]))
  );

  /** Update the `allInputsValid` state on render only. */
  useEffect(() => {
    if (
      request.flights.length > 0 &&
      Array.from(inputRowsValid.values()).every((e) => e === true)
    ) {
      onSubmit(inputRowFlightLegs);
    }
  }, []);

  return (
    <Box className="input-box" component="fieldset" sx={{ borderRadius: 3 }}>
      {request.flights.length > 0 ? (
        request.flights.map((leg, index) => (
          <Scope3Input
            flightLeg={leg}
            key={index}
            setValidity={(isValid: boolean) =>
              setInputRowsValid((row) => new Map(row).set(index, isValid))
            }
            setValue={(leg: Scope3FlightSegment) =>
              setInputRowFlightLegs((map) => new Map(map).set(index, leg))
            }
          />
        ))
      ) : (
        <Scope3Input
          setValidity={(isValid: boolean) =>
            setInputRowsValid((map) => new Map(map).set(0, isValid))
          }
          setValue={(leg: Scope3FlightSegment) =>
            setInputRowFlightLegs((map) => new Map(map).set(0, leg))
          }
        />
      )}
      <div className="show-emissions-button">
        <Button
          variant="contained"
          color="primary"
          onClick={() => onSubmit(inputRowFlightLegs)}
          disabled={Array.from(inputRowsValid.values()).includes(false)}>
          Show emissions
        </Button>
      </div>
    </Box>
  );
}

export default Scope3CalculatorForm;
