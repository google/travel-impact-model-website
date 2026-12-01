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

import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { ClickAwayListener, Typography } from "@mui/material";
import Alert from "@mui/material/Alert";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import ToggleButton from "@mui/material/ToggleButton";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FirebaseApp } from "firebase/app";
import FlightCalculatorForm from "../components/FlightCalculatorForm";
import RouteCalculatorForm from "../components/RouteCalculatorForm";
import Scope3CalculatorForm from "../components/Scope3CalculatorForm";
import RouteOutputData from "../components/RouteOutputData";
import Scope3OutputData from "../components/Scope3OutputData";
import Footer from "../components/Footer";
import Link from "../components/Link";
import OutputData from "../components/OutputData";
import MultiFlightForm from "../components/MultiFlightForm";
import TIMAppBar from "../components/TIMAppBar";
import {
  FLIGHT_ITINERARY_URL_PARAM,
  generateFlightItineraryUrlParam,
  parseScope3ItineraryUrlParam,
  parseFlightItineraryUrlParam,
  generateRouteItineraryUrlParam,
  detailedFlightEmissionsRequestToTypicalFlightEmissionsRequest,
} from "../data/flightItinerary";
import travelImpactModelApi from "../api/travelImpactModelApi";
import {
  ComputeDetailedFlightEmissionsResponse,
  ComputeTypicalFlightEmissionsResponse,
  ComputeScope3DetailedFlightEmissionsResponse,
  Flight,
  Market,
  Scope3FlightSegment,
  ModelVersion,
} from "../api/proto/generated/travelImpactModelProto";
import "./EmissionsCalculator.scss";
import Box from "@mui/material/Box";

interface EmissionsCalculatorProps {
  app: FirebaseApp;
}

function EmissionsCalculator({ app }: EmissionsCalculatorProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [toolTipOpen, setToolTipOpen] = useState(false);
  const [emissionsDataValid, setEmissionsDataValid] =
    useState<ComputeDetailedFlightEmissionsResponse>();
  const [typicalEmissionsDataValid, setTypicalEmissionsDataValid] =
    useState<ComputeTypicalFlightEmissionsResponse>();
  const [scope3EmissionsDataValid, setScope3EmissionsDataValid] =
    useState<ComputeScope3DetailedFlightEmissionsResponse>();
  const modelVersion = searchParams.get("v");
  const param = searchParams.get(FLIGHT_ITINERARY_URL_PARAM) ?? "";
  const flightRequest = parseFlightItineraryUrlParam(param);
  const routeRequest = detailedFlightEmissionsRequestToTypicalFlightEmissionsRequest(flightRequest);
  const scope3Request = parseScope3ItineraryUrlParam(param);

  let parsedModelVersion: ModelVersion | undefined = undefined;
  if (modelVersion) {
    const parts = modelVersion.split(".");
    if (
      parts.length === 3 &&
      !isNaN(Number(parts[0])) &&
      !isNaN(Number(parts[1])) &&
      !isNaN(Number(parts[2]))
    ) {
      parsedModelVersion = {
        major: parseInt(parts[0], 10),
        minor: parseInt(parts[1], 10),
        patch: parseInt(parts[2], 10),
      };
    }
  }

  const url = new URL(document.location.toString());
  const [selectedTab, setSelectedTab] = useState(
    url.pathname === "/lookup/route"
      ? "route"
      : url.pathname === "/lookup/scope3-flight"
        ? "scope3-flight"
        : "flight"
  );

  /** Change the URL so that it contains the details of the search. */
  function updateFlightUrl(itinerary: Flight[]) {
    const url = new URL(document.location.toString());
    url.searchParams.set(FLIGHT_ITINERARY_URL_PARAM, generateFlightItineraryUrlParam(itinerary));
    navigate(`${url.pathname}${url.search}`);
  }

  function updateRouteUrl(market: Market) {
    const url = new URL(document.location.toString());
    url.searchParams.set(FLIGHT_ITINERARY_URL_PARAM, generateRouteItineraryUrlParam(market));
    navigate(`${url.pathname}${url.search}`);
  }

  function updateScope3Url(itinerary: Scope3FlightSegment[]) {
    // For simplicity, using same flight url param logic, just setting origin and dest.
    // Real implementation would serialize cabin class, etc. if needed.
    const flights = itinerary.map(
      (leg) =>
        ({
          origin: leg.origin,
          destination: leg.destination,
          operatingCarrierCode: leg.carrierCode || "",
          flightNumber: leg.flightNumber ? leg.flightNumber.toString() : "",
          departureDate: leg.departureDate,
          cabinClass: leg.cabinClass,
        }) as Flight & { cabinClass?: number }
    );
    const url = new URL(document.location.toString());
    url.searchParams.set(FLIGHT_ITINERARY_URL_PARAM, generateFlightItineraryUrlParam(flights));
    navigate(`${url.pathname}${url.search}`);
  }

  const handleToggle = (event: React.MouseEvent, value: string) => {
    if (value === "route" || value === "flight" || value === "scope3-flight") {
      setEmissionsDataValid(undefined);
      setTypicalEmissionsDataValid(undefined);
      setScope3EmissionsDataValid(undefined);
      setSelectedTab(value);
      const url = new URL(document.location.toString());
      navigate(`/lookup/${value}${url.search}`);
    }
  };

  function onFlightSubmit(inputRowFlightLegs: Map<number, Flight>) {
    const flights: Flight[] = Array.from(inputRowFlightLegs.values()).map((flight) => {
      const flightData = { ...flight } as Flight & { cabinClass?: number };
      delete flightData.cabinClass;
      return flightData;
    });
    updateFlightUrl(flights);

    const updatedRequest = {
      ...flightRequest,
      flights: flights,
    };

    const emissionsData = travelImpactModelApi.getComputeDetailedFlightEmissions(
      updatedRequest,
      app
    );
    emissionsData.then((response) => {
      setEmissionsDataValid(response);
    });

    const typicalEmissionsData = travelImpactModelApi.getComputeTypicalFlightEmissions(
      detailedFlightEmissionsRequestToTypicalFlightEmissionsRequest(updatedRequest),
      app
    );
    typicalEmissionsData.then((response) => {
      setTypicalEmissionsDataValid(response);
    });
  }

  function onRouteSubmit(market: Market) {
    // Preserve the full flight info in the URL when switching tabs.
    // But update it when it's a differnt route.
    if (
      flightRequest?.flights[0]?.origin !== market?.origin ||
      flightRequest?.flights[0]?.destination !== market?.destination
    ) {
      updateRouteUrl(market);
    }

    const updatedRequest = {
      ...routeRequest,
      markets: [market],
    };

    const typicalEmissionsData = travelImpactModelApi.getComputeTypicalFlightEmissions(
      updatedRequest,
      app
    );
    typicalEmissionsData.then((response) => {
      setTypicalEmissionsDataValid(response);
    });
  }

  function onScope3Submit(inputRowFlightLegs: Map<number, Scope3FlightSegment>) {
    const flights: Scope3FlightSegment[] = Array.from(inputRowFlightLegs.values());
    updateScope3Url(flights);

    const updatedRequest = {
      ...scope3Request,
      flights: flights,
      modelVersion: parsedModelVersion,
    };

    const scope3EmissionsData = travelImpactModelApi.getComputeScope3DetailedFlightEmissions(
      updatedRequest,
      app
    );
    scope3EmissionsData.then((response) => {
      setScope3EmissionsDataValid(response);
    });
  }

  const CcLicencingLink = (
    <Link text="CC BY-SA 4.0" href="https://creativecommons.org/licenses/by-sa/4.0/" />
  );

  let activeModelVersion;
  if (selectedTab === "route") {
    activeModelVersion = typicalEmissionsDataValid?.modelVersion;
  } else if (selectedTab === "scope3-flight") {
    activeModelVersion = scope3EmissionsDataValid?.modelVersion;
  } else {
    activeModelVersion = emissionsDataValid?.modelVersion;
  }

  let modelVersionString = "";
  if (activeModelVersion) {
    const mv = activeModelVersion;
    modelVersionString = `Model Version: ${mv.major}.${mv.minor}.${mv.patch}`;
  }
  const modelVersionWarning = "This data is using the latest model version.";

  const variant = "background-none";

  return (
    <div>
      <title>Emissions Calculator</title>
      <meta
        name="description"
        content="Use the TIM calculator to estimate route or flight emissions. Enter your trip details to get a clear, per-passenger breakdown of carbon impact."
      />
      <TIMAppBar variant={variant} />
      <div className="emissionscalculator-container" role="main" id="main" tabIndex={-1}>
        <Typography variant="h2" component="h1">
          Emissions Calculator
        </Typography>
        {flightRequest?.flights.length > 1 ? (
          // Multi-flight page: clickable links for each leg.
          <>
            <Typography component="h2" variant="h5">
              All flights
            </Typography>
            <MultiFlightForm request={flightRequest} />
          </>
        ) : (
          // 3 tabs to select Route, Flight or Scope 3 Flight.
          <>
            <Box sx={{ pb: 3 }}>
              <ToggleButtonGroup
                exclusive
                fullWidth
                size="large"
                aria-label="Select Route, Flight or Scope 3 Flight Emissions Calculator"
                value={selectedTab}>
                <ToggleButton value="route" onChange={handleToggle}>
                  Route
                </ToggleButton>
                <ToggleButton value="flight" onChange={handleToggle}>
                  Specific flight
                </ToggleButton>
                <ToggleButton value="scope3-flight" onChange={handleToggle}>
                  Scope 3 flight
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            {selectedTab === "route" ? (
              <Box>
                <Typography variant="body1" component="span">
                  Add your route info to see typical emissions per passenger
                </Typography>
                <RouteCalculatorForm request={routeRequest} onSubmit={onRouteSubmit} />
                {routeRequest.markets.length === 1 && typicalEmissionsDataValid && (
                  <RouteOutputData typicalEmissionsData={typicalEmissionsDataValid} />
                )}
              </Box>
            ) : selectedTab === "scope3-flight" ? (
              <Box>
                <Typography variant="body1" component="span">
                  Add your flight info to see Scope 3 Category 6 emissions estimates per passenger.
                  Providing exact flight details yields Tier 1 (flight-specific direct flight) data,
                  while entering origin and destination provides Tier 2 (typical route) emissions
                </Typography>
                <ClickAwayListener
                  onClickAway={() => {
                    setToolTipOpen(false);
                  }}>
                  <Tooltip
                    className="info-icon"
                    title="Scope 3 flight emissions data is only available for past flights."
                    onClose={() => setToolTipOpen(false)}
                    open={toolTipOpen}>
                    <IconButton
                      aria-label={
                        toolTipOpen
                          ? "Scope 3 flight emissions data is only available for past flights."
                          : "Click to show tooltip."
                      }
                      onClick={() => setToolTipOpen(!toolTipOpen)}
                      sx={{ margin: "-8px 0", padding: "16px" }}>
                      <InfoOutlinedIcon />
                    </IconButton>
                  </Tooltip>
                </ClickAwayListener>
                <Scope3CalculatorForm request={scope3Request} onSubmit={onScope3Submit} />
                {scope3Request.flights.length === 1 && scope3EmissionsDataValid && (
                  <Scope3OutputData scope3EmissionsData={scope3EmissionsDataValid} />
                )}
              </Box>
            ) : (
              <Box>
                <Typography variant="body1" component="span">
                  Add your flight info to see emissions estimates per passenger
                </Typography>
                <ClickAwayListener
                  onClickAway={() => {
                    setToolTipOpen(false);
                  }}>
                  <Tooltip
                    className="info-icon"
                    title="Emissions data is only available for future flights."
                    onClose={() => setToolTipOpen(false)}
                    open={toolTipOpen}>
                    <IconButton
                      aria-label={
                        toolTipOpen
                          ? "Emissions data is only available for future flights."
                          : "Click to show tooltip."
                      }
                      onClick={() => setToolTipOpen(!toolTipOpen)}
                      sx={{ margin: "-8px 0", padding: "16px" }}>
                      <InfoOutlinedIcon />
                    </IconButton>
                  </Tooltip>
                </ClickAwayListener>
                {modelVersion && emissionsDataValid && (
                  <Alert
                    className="alert-icon"
                    severity="warning"
                    aria-label={`Warning: ${modelVersionWarning}`}>
                    <span className="screen-reader-only">Warning:</span>
                    <span>{modelVersionWarning}</span>
                  </Alert>
                )}
                <FlightCalculatorForm request={flightRequest} onSubmit={onFlightSubmit} />
                {flightRequest.flights.length === 1 && emissionsDataValid && (
                  <OutputData
                    emissionsData={emissionsDataValid}
                    typicalEmissionsData={typicalEmissionsDataValid}
                  />
                )}
              </Box>
            )}
          </>
        )}
        <Footer prefixInfo={modelVersionString} extraLink={CcLicencingLink} variant={variant} />
      </div>
    </div>
  );
}

export default EmissionsCalculator;
