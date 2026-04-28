exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Scheduling ground contact for ${event.spacecraftId}...`);
      resolve();
    }, 2000);
  });

  const stationPasses = [
    { station: 'GS-SVALBARD',  riseTime: new Date(Date.now() + 25 * 60000).toISOString(), setTime: new Date(Date.now() + 35 * 60000).toISOString(), maxElevDeg: 62, contactDurationMin: 10 },
    { station: 'GS-FAIRBANKS', riseTime: new Date(Date.now() + 70 * 60000).toISOString(), setTime: new Date(Date.now() + 79 * 60000).toISOString(), maxElevDeg: 44, contactDurationMin: 9 },
    { station: 'GS-PERTH',     riseTime: new Date(Date.now() + 120 * 60000).toISOString(), setTime: new Date(Date.now() + 130 * 60000).toISOString(), maxElevDeg: 38, contactDurationMin: 10 },
    { station: 'GS-SANTIAGO',  riseTime: new Date(Date.now() + 155 * 60000).toISOString(), setTime: new Date(Date.now() + 166 * 60000).toISOString(), maxElevDeg: 71, contactDurationMin: 11 },
  ];

  const nextPass = stationPasses[0];
  const totalContactMinutesIn24h = stationPasses.reduce((sum, p) => sum + p.contactDurationMin, 0);
  const dataVolumePerPassMb = 1200;

  const scheduledActivities = [
    { activity: 'TELEMETRY_DOWNLINK', priority: 1, durationMin: 3 },
    { activity: 'COMMAND_UPLINK', priority: 2, durationMin: 2 },
    { activity: 'PAYLOAD_DOWNLINK', priority: 3, durationMin: 4 },
    { activity: 'RANGING', priority: 4, durationMin: 1 },
  ];

  return {
    ...event,
    groundContactSchedule: {
      scheduledPasses: stationPasses,
      nextPass,
      totalContactMinutesIn24h,
      dataToDownloadMb: dataVolumePerPassMb * stationPasses.length,
      scheduledActivities,
      scheduledAt: new Date().toISOString(),
    },
    contactScheduleStatus: 'SCHEDULED',
  };
};
