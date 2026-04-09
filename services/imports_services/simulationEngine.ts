
import { InputMetrics, NetworkConfig, SimulationDataPoint, SimulationStats } from '../../types';

export interface BatchResult {
  points: SimulationDataPoint[];
  batchAggregated: Record<number, { sum: number; count: number }>;
}

/**
 * Generates a batch of Monte Carlo simulation data points based on input metrics and network configuration.
 */
export const generateSimulationBatch = (
  metrics: InputMetrics,
  config: NetworkConfig,
  batchSize: number,
  startId: number
): BatchResult => {
  const points: SimulationDataPoint[] = [];
  const batchAggregated: Record<number, { sum: number; count: number }> = {};
  const currentMaxRange = config.maxPostsRange || 25;

  for (let i = 0; i < batchSize; i++) {
    const posts = Math.floor(Math.random() * currentMaxRange) + 1;
    
    // --- 1. Virality & Market Noise ---
    const marketNoise = Math.random(); 
    // Influencers increase volatility slightly (higher chance of spikes)
    const volatilityAdjusted = config.viralityVolatility * (1 + (metrics.influencerImpact - 1) * 0.2);
    const viralityMultiplier = Math.exp((marketNoise - 0.5) * volatilityAdjusted); 
    
    // --- 2. Quality Simulation (Truncated Normal) ---
    const mean = (metrics.minQuality + metrics.maxQuality) / 2;
    const range = metrics.maxQuality - metrics.minQuality;
    const stdDev = range > 0 ? range / 6 : 0;

    let u = 0, v = 0;
    while(u === 0) u = Math.random(); 
    while(v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);

    let gaussianQuality = mean + (z * stdDev);
    const actualContentQuality = Math.max(metrics.minQuality, Math.min(metrics.maxQuality, gaussianQuality));

    // --- 3. Reach Calculation (Influencer Impact) ---
    let reachMultiplier = Math.log(posts + 1) * (1 + metrics.brandLoyalty / 200);
    // Apply Influencer Amplification directly to reach
    reachMultiplier *= metrics.influencerImpact;
    
    let grossImpressions = metrics.activeUsers * reachMultiplier;

    // --- 4. CTR & Feed Competition (Competition Penalty) ---
    const stressFactor = posts / (config.frequencyTolerance * 5); 
    let effectiveCTR = metrics.ctr;
    
    // Apply Feed Competition: High competition reduces effective CTR (harder to stand out)
    // 1=No effect, 5=High penalty (up to 32% reduction)
    const competitionPenalty = 1 - ((metrics.feedCompetition - 1) * 0.08);
    effectiveCTR *= Math.max(0.5, competitionPenalty);

    if (stressFactor > 1.5) {
      const excess = stressFactor - 1.5;
      const fatiguePenalty = Math.pow(excess, 2) * config.decayRate * 5; 
      effectiveCTR = Math.max(0.1, effectiveCTR - fatiguePenalty);
    }
    
    const qualityBonus = (actualContentQuality / 5) * config.qualityWeight;
    effectiveCTR = effectiveCTR * Math.max(0.5, qualityBonus); 
    
    const clicks = grossImpressions * (effectiveCTR / 100);

    // --- 5. Qualification & Retention (Retention Loop) ---
    const adjustedBounceRate = Math.min(95, metrics.bounceRate + (posts > (currentMaxRange * 0.7) ? 5 : 0));
    let qualifiedVisits = clicks * (1 - (adjustedBounceRate / 100));
    
    // Apply Retention: Adds incremental qualified visits from returning users
    // 20% Retention = 1.06x boost, 100% Retention = 1.3x boost roughly
    const retentionBoost = 1 + (metrics.retentionRate / 100) * 0.3;
    qualifiedVisits *= retentionBoost;

    // --- 6. Conversion & Seasonality (Seasonality) ---
    let finalConversionRate = (metrics.conversionRate / 100) * (actualContentQuality / 7) * viralityMultiplier;
    
    // Apply Seasonality Global Multiplier
    finalConversionRate *= metrics.seasonality;
    
    const conversions = qualifiedVisits * finalConversionRate;
    const revenue = conversions * metrics.averageTicket;

    // Add to batch results
    points.push({
      postsPerWeek: posts,
      projectedRevenue: revenue,
      viralityFactor: viralityMultiplier,
      usedQuality: actualContentQuality,
      id: startId + i,
    });

    // Aggregate locally for this batch
    if (!batchAggregated[posts]) {
        batchAggregated[posts] = { sum: 0, count: 0 };
    }
    batchAggregated[posts].sum += revenue;
    batchAggregated[posts].count += 1;
  }

  return { points, batchAggregated };
};

/**
 * Merges a batch of simulation results into the global cumulative stats.
 * Handles the math for averaging, max finding, and total counting.
 */
export const aggregateBatchResults = (
    prevStats: SimulationStats, 
    batchAggregated: Record<number, { sum: number; count: number }>,
    batchSize: number
): SimulationStats => {
    const newAggregated = { ...prevStats.aggregatedData };
    
    // Merge batch aggregation into global aggregation
    Object.entries(batchAggregated).forEach(([key, val]) => {
        const posts = parseInt(key);
        if (!newAggregated[posts]) {
            newAggregated[posts] = { sum: 0, count: 0, avg: 0 };
        }
        newAggregated[posts].sum += val.sum;
        newAggregated[posts].count += val.count;
        newAggregated[posts].avg = newAggregated[posts].sum / newAggregated[posts].count;
    });

    // Recalculate Best Performance
    // Scanning all keys ensures accuracy if averages shift
    let bestP = 0;
    let maxRev = 0;

    Object.entries(newAggregated).forEach(([p, d]) => {
        const stats = d as { sum: number; count: number; avg: number };
        if (stats.avg > maxRev) {
            maxRev = stats.avg;
            bestP = parseInt(p);
        }
    });

    return {
        totalSimulations: prevStats.totalSimulations + batchSize,
        aggregatedData: newAggregated,
        bestPostCount: bestP,
        maxRevenue: maxRev
    };
};
