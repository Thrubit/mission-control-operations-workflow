exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Assessing health of spacecraft ${event.spacecraftId} in phase ${event.missionPhase}...`);
      resolve();
    }, 2000);
  });

  const missionPhaseHealthThresholds = {
    LAUNCH:          { maxSubsystemAlerts: 0, allowDegradedMode: false },
    ASCENT:          { maxSubsystemAlerts: 0, allowDegradedMode: false },
    SEPARATION:      { maxSubsystemAlerts: 1, allowDegradedMode: false },
    EARLY_ORBIT:     { maxSubsystemAlerts: 2, allowDegradedMode: true },
    ORBIT_RAISING:   { maxSubsystemAlerts: 1, allowDegradedMode: false },
    ON_STATION:      { maxSubsystemAlerts: 3, allowDegradedMode: true },
    PAYLOAD_OPS:     { maxSubsystemAlerts: 2, allowDegradedMode: true },
    STATION_KEEPING: { maxSubsystemAlerts: 2, allowDegradedMode: true },
    SAFE_MODE:       { maxSubsystemAlerts: 5, allowDegradedMode: true },
    DEORBIT:         { maxSubsystemAlerts: 1, allowDegradedMode: false },
    REENTRY:         { maxSubsystemAlerts: 0, allowDegradedMode: false },
  };

  const subsystemHealthChecks = [
    { subsystem: 'POWER',           status: 'NOMINAL', voltage: 29.1, current: 8.8 },
    { subsystem: 'THERMAL',         status: 'NOMINAL', tempC: 34 },
    { subsystem: 'ATTITUDE_CONTROL', status: 'NOMINAL', pointingErrorDeg: 0.04 },
    { subsystem: 'PROPULSION',      status: 'NOMINAL', tankPressurePsi: 238 },
    { subsystem: 'COMMUNICATIONS',  status: 'NOMINAL', snrDb: 18.4 },
    { subsystem: 'ONBOARD_COMPUTER', status: 'NOMINAL', cpuPct: 28 },
    { subsystem: 'PAYLOAD',         status: 'NOMINAL', dataRecordedGB: 4.2 },
  ];

  const alertingSubsystems = subsystemHealthChecks.filter((s) => s.status !== 'NOMINAL');
  const threshold = missionPhaseHealthThresholds[event.missionPhase] || { maxSubsystemAlerts: 3, allowDegradedMode: true };
  const overThreshold = alertingSubsystems.length > threshold.maxSubsystemAlerts;

  const overallHealth = alertingSubsystems.length === 0 ? 'NOMINAL'
    : alertingSubsystems.length <= threshold.maxSubsystemAlerts ? 'DEGRADED'
    : 'CRITICAL';

  return {
    ...event,
    healthAssessment: {
      subsystemChecks: subsystemHealthChecks,
      alertCount: alertingSubsystems.length,
      alertingSubsystems: alertingSubsystems.map((s) => s.subsystem),
      overallHealth,
      safeModeRequired: overThreshold && !threshold.allowDegradedMode,
      assessedAt: new Date().toISOString(),
    },
    spacecraftHealth: overallHealth,
  };
};
