exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Uploading mission commands to ${event.spacecraftId}...`);
      resolve();
    }, 2000);
  });

  const missionPhaseCommands = {
    ORBIT_RAISING:   ['CMD_GYRO_CAL', 'CMD_APOGEE_BURN_ARM', 'CMD_FIRE_MAIN_ENGINE', 'CMD_POST_BURN_TELEMETRY'],
    STATION_KEEPING: ['CMD_SK_BURN_SEQUENCE', 'CMD_VERIFY_ORBIT', 'CMD_MOMENTUM_DUMP'],
    PAYLOAD_OPS:     ['CMD_PAYLOAD_POWER_ON', 'CMD_OBS_SCHEDULE_LOAD', 'CMD_DOWNLINK_ARM'],
    SAFE_MODE:       ['CMD_SAFE_MODE_EXIT', 'CMD_SUN_POINT_NORMAL', 'CMD_REACQUIRE_ATTITUDE'],
    DEORBIT:         ['CMD_DEORBIT_BURN_ARM', 'CMD_SEPARATION_TRIGGER', 'CMD_TERMINATE'],
    ON_STATION:      ['CMD_STATION_CHECK', 'CMD_PAYLOAD_STATUS', 'CMD_HOUSEKEEPING'],
    EARLY_ORBIT:     ['CMD_DEPLOY_SOLAR_ARRAYS', 'CMD_INITIAL_ATTITUDE_ACQ', 'CMD_COMM_INIT'],
  };

  const commands = missionPhaseCommands[event.missionPhase] || ['CMD_HOUSEKEEPING', 'CMD_STATUS_REQUEST'];

  const uplinkRecords = commands.map((cmd, idx) => ({
    sequence: idx + 1,
    command: cmd,
    apid: `0x${(0x100 + idx).toString(16).toUpperCase()}`,
    status: 'ACKNOWLEDGED',
    executionTime: new Date(Date.now() + (event.groundContactSchedule?.nextPass
      ? new Date(event.groundContactSchedule.nextPass.riseTime).getTime() - Date.now()
      : 25 * 60000) + idx * 2000).toISOString(),
  }));

  return {
    ...event,
    commandUplink: {
      totalCommands: commands.length,
      uplinkRecords,
      sequenceChecksum: `0x${commands.join('').split('').reduce((a, c) => a + c.charCodeAt(0), 0).toString(16).toUpperCase()}`,
      encryptionEnabled: true,
      authCode: `AUTH-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      uploadedAt: new Date().toISOString(),
    },
    commandUploadStatus: 'UPLOADED',
  };
};
