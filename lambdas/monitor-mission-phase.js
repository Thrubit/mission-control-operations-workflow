exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Monitoring mission phase ${event.missionPhase} for ${event.spacecraftId}...`);
      resolve();
    }, 2000);
  });

  const phaseKPIs = {
    LAUNCH:          { expectedDurationMin: 12,   successCriteria: ['LIFTOFF', 'MAX_Q_CLEARED', 'MECO', 'SEPARATION'] },
    ASCENT:          { expectedDurationMin: 10,   successCriteria: ['STAGE_SEP', 'FAIRING_SEP', 'SECO'] },
    EARLY_ORBIT:     { expectedDurationMin: 180,  successCriteria: ['SOLAR_ARRAY_DEPLOY', 'COMM_ESTABLISHED', 'ATTITUDE_ACQD'] },
    ORBIT_RAISING:   { expectedDurationMin: 300,  successCriteria: ['APOGEE_BURN_COMPLETE', 'TARGET_ORBIT_ACHIEVED'] },
    ON_STATION:      { expectedDurationMin: 43800, successCriteria: ['PAYLOAD_OPS_NOMINAL', 'POWER_POSITIVE', 'SK_WINDOW_MET'] },
    PAYLOAD_OPS:     { expectedDurationMin: 60,   successCriteria: ['PAYLOAD_ON', 'DATA_COLLECTION_STARTED', 'DOWNLINK_OK'] },
    STATION_KEEPING: { expectedDurationMin: 45,   successCriteria: ['SK_BURN_COMPLETE', 'ORBIT_VERIFIED'] },
    DEORBIT:         { expectedDurationMin: 90,   successCriteria: ['DEORBIT_BURN_COMPLETE', 'REENTRY_CONFIRMED'] },
  };

  const phaseConfig = phaseKPIs[event.missionPhase] || { expectedDurationMin: 60, successCriteria: ['NOMINAL_OPS'] };
  const achievedCriteria = phaseConfig.successCriteria.map((c) => ({ criterion: c, achieved: true, achievedAt: new Date().toISOString() }));

  const kpiMeasurements = {
    orbitInsertionAccuracyKm: parseFloat((Math.random() * 2).toFixed(2)),
    payloadDataCollectedGB: parseFloat((Math.random() * 10).toFixed(1)),
    powerMarginW: parseFloat((50 + Math.random() * 100).toFixed(1)),
    attitudeAccuracyArcSec: parseFloat((Math.random() * 10).toFixed(1)),
    fuelRemainingKg: parseFloat((50 + Math.random() * 200).toFixed(1)),
  };

  const phaseSuccessful = achievedCriteria.every((c) => c.achieved);

  return {
    ...event,
    missionPhaseMonitoring: {
      phase: event.missionPhase,
      successCriteriaResults: achievedCriteria,
      kpiMeasurements,
      phaseSuccessful,
      nextPhase: event.nextMissionPhase || 'ON_STATION',
      monitoredAt: new Date().toISOString(),
    },
    phaseStatus: phaseSuccessful ? 'COMPLETE' : 'IN_PROGRESS',
  };
};
