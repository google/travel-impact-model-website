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

import ErrorIcon from "@mui/icons-material/Error";
import { InputAdornment, TextField, MenuItem } from "@mui/material";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import {
  Scope3FlightSegment,
  Scope3FlightSegment_CabinClass,
} from "../api/proto/generated/travelImpactModelProto";
import { convertDateMessageToString, convertStringToDateMessage } from "../data/flightDate";
import {
  NUMBER_OF_DAYS_IN_YEAR,
  getCarrierCodeHelperText,
  getDateHelperText,
  getDestinationHelperText,
  getFlightNumberHelperText,
  getOriginHelperText,
  isCarrierCodeTextErrorMessage,
  isFlightNumberTextErrorMessage,
  isOriginDestinationTextErrorMessage,
} from "../data/flightInputValidation";
import LiveFormHelperText from "./LiveFormHelperText";

interface Scope3InputFieldsProps {
  flightLeg?: Scope3FlightSegment;
  setValidity: (isValid: boolean) => void;
  setValue: (leg: Scope3FlightSegment) => void;
}

function Scope3Input(props: Scope3InputFieldsProps) {
  const [inputs, setInputs] = useState({
    origin: {
      value: props.flightLeg?.origin,
      helperText: getOriginHelperText(props.flightLeg?.origin),
      helperTextKey: 0,
      isError: isOriginDestinationTextErrorMessage(props.flightLeg?.origin),
    },
    destination: {
      value: props.flightLeg?.destination,
      helperText: getDestinationHelperText(props.flightLeg?.destination),
      helperTextKey: 0,
      isError: isOriginDestinationTextErrorMessage(props.flightLeg?.destination),
    },
    carrierCode: {
      value: props.flightLeg?.carrierCode,
      helperText: props.flightLeg?.carrierCode
        ? getCarrierCodeHelperText(props.flightLeg?.carrierCode)
        : undefined,
      helperTextKey: 0,
      isError: props.flightLeg?.carrierCode
        ? isCarrierCodeTextErrorMessage(props.flightLeg?.carrierCode)
        : false,
    },
    flightNumber: {
      value: props.flightLeg?.flightNumber?.toString(),
      helperText: props.flightLeg?.flightNumber
        ? getFlightNumberHelperText(props.flightLeg?.flightNumber.toString())
        : undefined,
      helperTextKey: 0,
      isError: props.flightLeg?.flightNumber
        ? isFlightNumberTextErrorMessage(props.flightLeg?.flightNumber.toString())
        : false,
    },
    date: {
      value: props.flightLeg?.departureDate
        ? dayjs(convertDateMessageToString(props.flightLeg?.departureDate))
        : dayjs(),
      helperText: getDateHelperText(
        props.flightLeg?.departureDate ?? convertStringToDateMessage(dayjs().format("YYYYMMDD")),
        /*scope3=*/ true
      ),
      helperTextKey: 0,
    },
    cabinClass: {
      value: props.flightLeg?.cabinClass || Scope3FlightSegment_CabinClass.ECONOMY,
    },
  });

  function getValueAsFlight(): Scope3FlightSegment {
    const segment: Scope3FlightSegment = {
      origin: inputs.origin.value || "",
      destination: inputs.destination.value || "",
      departureDate: convertStringToDateMessage(inputs.date.value.format("YYYYMMDD")),
      cabinClass: inputs.cabinClass.value,
    };
    if (inputs.carrierCode.value) {
      segment.carrierCode = inputs.carrierCode.value;
    }
    if (inputs.flightNumber.value) {
      segment.flightNumber = parseInt(inputs.flightNumber.value);
    }
    return segment;
  }

  useEffect(() => {
    const isValid =
      !!inputs.origin.value &&
      !inputs.origin.helperText &&
      !!inputs.destination.value &&
      !inputs.destination.helperText &&
      !inputs.carrierCode.helperText &&
      !inputs.flightNumber.helperText &&
      !!inputs.date.value &&
      !inputs.date.helperText;
    props.setValue(getValueAsFlight());
    props.setValidity(isValid);
  }, [inputs]);

  return (
    <div className="flight-input-container">
      <TextField
        sx={{ minWidth: "20%" }}
        required
        name="origin"
        label="Origin"
        defaultValue={inputs.origin.value}
        id="origin"
        onChange={(e) =>
          setInputs((prev) => ({
            ...prev,
            origin: {
              value: e.target.value,
              helperText: getOriginHelperText(e.target.value),
              helperTextKey: Math.random(),
              isError: isOriginDestinationTextErrorMessage(e.target.value),
            },
          }))
        }
        error={inputs.origin.isError}
        helperText={inputs.origin.helperText}
        slots={{
          formHelperText: LiveFormHelperText,
        }}
        slotProps={{
          formHelperText: { "aria-live": "assertive", helperTextKey: inputs.origin.helperTextKey },
          inputLabel: { "aria-hidden": true },
          input: {
            inputProps: { "aria-label": "Origin" },
            endAdornment: inputs.origin.isError ? (
              <InputAdornment position="end">
                <ErrorIcon color="error" />
              </InputAdornment>
            ) : (
              <></>
            ),
          },
        }}
      />
      <TextField
        sx={{ minWidth: "20%" }}
        required
        name="destination"
        label="Destination"
        defaultValue={inputs.destination.value}
        id="destination"
        onChange={(e) =>
          setInputs((prev) => ({
            ...prev,
            destination: {
              value: e.target.value,
              helperText: getDestinationHelperText(e.target.value),
              helperTextKey: Math.random(),
              isError: isOriginDestinationTextErrorMessage(e.target.value),
            },
          }))
        }
        error={inputs.destination.isError}
        helperText={inputs.destination.helperText}
        slots={{
          formHelperText: LiveFormHelperText,
        }}
        slotProps={{
          formHelperText: {
            "aria-live": "assertive",
            helperTextKey: inputs.destination.helperTextKey,
          },
          inputLabel: { "aria-hidden": true },
          input: {
            inputProps: { "aria-label": "Destination" },
            endAdornment: inputs.destination.isError ? (
              <InputAdornment position="end">
                <ErrorIcon color="error" />
              </InputAdornment>
            ) : (
              <></>
            ),
          },
        }}
      />
      <TextField
        name="carrierCode"
        label="Carrier Code"
        defaultValue={inputs.carrierCode.value}
        id="carrierCode"
        onChange={(e) =>
          setInputs((prev) => ({
            ...prev,
            carrierCode: {
              value: e.target.value,
              helperText: e.target.value ? getCarrierCodeHelperText(e.target.value) : undefined,
              helperTextKey: Math.random(),
              isError: e.target.value ? isCarrierCodeTextErrorMessage(e.target.value) : false,
            },
          }))
        }
        error={inputs.carrierCode.isError}
        helperText={inputs.carrierCode.helperText}
        slots={{
          formHelperText: LiveFormHelperText,
        }}
        slotProps={{
          formHelperText: {
            "aria-live": "assertive",
            helperTextKey: inputs.carrierCode.helperTextKey,
          },
          inputLabel: {
            "aria-hidden": true,
          },
          input: {
            inputProps: { "aria-label": "Carrier Code" },
            endAdornment: inputs.carrierCode.isError ? (
              <InputAdornment position="end">
                <ErrorIcon color="error" />
              </InputAdornment>
            ) : (
              <></>
            ),
          },
        }}
      />
      <TextField
        name="flightNumber"
        label="Flight Number"
        defaultValue={inputs.flightNumber.value}
        id="flightNumber"
        onChange={(e) =>
          setInputs((prev) => ({
            ...prev,
            flightNumber: {
              value: e.target.value,
              helperText: e.target.value ? getFlightNumberHelperText(e.target.value) : undefined,
              helperTextKey: Math.random(),
              isError: e.target.value ? isFlightNumberTextErrorMessage(e.target.value) : false,
            },
          }))
        }
        error={!!inputs.flightNumber.isError}
        helperText={inputs.flightNumber.helperText}
        slots={{
          formHelperText: LiveFormHelperText,
        }}
        slotProps={{
          formHelperText: {
            "aria-live": "assertive",
            helperTextKey: inputs.flightNumber.helperTextKey,
          },
          inputLabel: {
            "aria-hidden": true,
          },
          input: {
            inputProps: { "aria-label": "Flight Number" },
            endAdornment: inputs.flightNumber.isError ? (
              <InputAdornment position="end">
                <ErrorIcon color="error" />
              </InputAdornment>
            ) : (
              <></>
            ),
          },
        }}
      />
      <TextField
        select
        label="Cabin Class"
        value={inputs.cabinClass.value}
        onChange={(e) => {
          setInputs((prev) => ({
            ...prev,
            cabinClass: { value: e.target.value as unknown as Scope3FlightSegment_CabinClass },
          }));
        }}>
        <MenuItem value={Scope3FlightSegment_CabinClass.ECONOMY}>Economy</MenuItem>
        <MenuItem value={Scope3FlightSegment_CabinClass.PREMIUM_ECONOMY}>Premium Economy</MenuItem>
        <MenuItem value={Scope3FlightSegment_CabinClass.BUSINESS}>Business</MenuItem>
        <MenuItem value={Scope3FlightSegment_CabinClass.FIRST}>First</MenuItem>
      </TextField>
      <DesktopDatePicker
        label="Departure Date"
        defaultValue={inputs.date.value}
        format="YYYY/MM/DD"
        onChange={(e) => {
          const newDate = e ?? dayjs();
          setInputs((prev) => ({
            ...prev,
            date: {
              value: newDate,
              helperText: getDateHelperText(
                convertStringToDateMessage(newDate.format("YYYYMMDD")),
                /*scope3=*/ true
              ),
              helperTextKey: Math.random(),
            },
          }));
        }}
        disableFuture
        maxDate={dayjs().add(NUMBER_OF_DAYS_IN_YEAR, "day")}
        slotProps={{
          textField: {
            slots: {
              formHelperText: LiveFormHelperText,
            },
            slotProps: {
              /* eslint-disable  @typescript-eslint/no-explicit-any */
              formHelperText: {
                "aria-live": "assertive",
                helperTextKey: inputs.date.helperTextKey,
              } as any,
              /* eslint-enable  @typescript-eslint/no-explicit-any */
              inputLabel: { "aria-hidden": true },
              input: { "aria-label": "Departure Date" },
            },
            helperText: inputs.date.helperText,
            required: true,
          },
          openPickerButton: {
            "aria-label": `Departure date, selected date is ${inputs.date.value.format(
              "MMM DD, YYYY"
            )}`,
          },
        }}
      />
    </div>
  );
}

export default Scope3Input;
