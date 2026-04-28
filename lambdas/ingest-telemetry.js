exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Ingesting telemetry frame for spacecraft ${event.spacecraftId}, mission ${event.missionId}...`);
      resolve();
    }, 2000);
  });

  const required = ['spacecraftId', 'missionId', 'missionPhase', 'telemetrySource', 'orbitEpoch'];
  const missing = required.filter((f) => !event[f]);
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }

  const validPhases = [
    'LAUNCH', 'ASCENT', 'SEPARATION', 'EARLY_ORBIT', 'ORBIT_RAISING',
    'ON_STATION', 'PAYLOAD_OPS', 'STATION_KEEPING', 'SAFE_MODE', 'DEORBIT', 'REENTRY',
  ];
  if (!validPhases.includes(event.missionPhase)) {
    throw new Error(`Invalid missionPhase: ${event.missionPhase}. Must be one of: ${validPhases.join(', ')}`);
  }

  const groundStationNetwork = {
    'GS-SVALBARD':  { lat: 78.2, lon: 15.4, minElev: 5,  tracking: 'S-BAND', maxBitrate: 10e6 },
    'GS-SANTIAGO':  { lat: -33.4, lon: -70.6, minElev: 10, tracking: 'X-BAND', maxBitrate: 150e6 },
    'GS-PERTH':     { lat: -31.9, lon: 115.9, minElev: 5,  tracking: 'S-BAND', maxBitrate: 8e6 },
    'GS-DONGARA':   { lat: -29.2, lon: 114.9, minElev: 5,  tracking: 'X-BAND', maxBitrate: 200e6 },
    'GS-FAIRBANKS': { lat: 64.8, lon: -147.7, minElev: 5,  tracking: 'S-BAND', maxBitrate: 10e6 },
    'GS-FUCINO':    { lat: 41.9, lon: 13.6, minElev: 10, tracking: 'KA-BAND', maxBitrate: 500e6 },
  };

  const station = groundStationNetwork[event.telemetrySource] || groundStationNetwork['GS-SVALBARD'];

  const telemetryFrame = {
    frameId: `TLM-${event.spacecraftId}-${Date.now()}`,
    receivedAt: new Date().toISOString(),
    signalStrengthDbm: -88 + Math.random() * 20,
    bitErrorRate: parseFloat((Math.random() * 1e-7).toExponential(2)),
    frameCount: Math.floor(Math.random() * 100000),
    groundStation: event.telemetrySource,
    stationConfig: station,
    doppler: parseFloat((Math.random() * 2 - 1).toFixed(4)),
    rangeKm: 550 + Math.random() * 200,
  };

  return {
    ...event,
    telemetryIngestion: telemetryFrame,
    telemetryStatus: 'INGESTED',
    operationsTimestamp: new Date().toISOString(),
  };
};
