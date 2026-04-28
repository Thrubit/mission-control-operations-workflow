exports.handler = async (event) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Generating mission report for ${event.spacecraftId}, phase ${event.missionPhase}...`);
      resolve();
    }, 2000);
  });

  const missionDaysSinceLaunch = event.missionDaysSinceLaunch || Math.floor(Math.random() * 365);
  const totalContactsToDate = missionDaysSinceLaunch * 4;
  const payloadDataCollected = parseFloat((missionDaysSinceLaunch * 8.5).toFixed(1));

  const anomalyLog = event.anomalies || [];
  const openAnomalies = anomalyLog.filter((a) => a.status !== 'CLOSED').length;
  const closedAnomalies = anomalyLog.length - openAnomalies;

  const missionHealthScore = Math.max(0, 100 - openAnomalies * 5 - (event.healthAssessment?.alertCount || 0) * 3);

  const reportSections = {
    executiveSummary: {
      spacecraftId: event.spacecraftId,
      missionId: event.missionId,
      missionPhase: event.missionPhase,
      missionDaysSinceLaunch,
      spacecraftHealth: event.spacecraftHealth || 'NOMINAL',
      missionHealthScore,
    },
    operationsMetrics: {
      totalContactsToDate,
      payloadDataCollectedGB: payloadDataCollected,
      commandsExecutedToDate: totalContactsToDate * 6,
      anomalyCount: anomalyLog.length,
      openAnomalies,
      closedAnomalies,
    },
    currentPhaseStatus: event.missionPhaseMonitoring || {},
    maneuverHistory: event.maneuverPlan ? [event.maneuverPlan] : [],
    groundContactSchedule: event.groundContactSchedule?.scheduledPasses || [],
    recommendations: openAnomalies > 0
      ? ['SCHEDULE_ANOMALY_REVIEW', 'INCREASE_CONTACT_FREQUENCY']
      : ['CONTINUE_NOMINAL_OPS'],
    generatedAt: new Date().toISOString(),
    reportId: `RPT-${event.spacecraftId}-${Date.now()}`,
  };

  return {
    ...event,
    missionReport: reportSections,
    reportStatus: 'GENERATED',
    missionCycleComplete: true,
  };
};
