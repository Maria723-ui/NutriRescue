/**
 * NutriRescue: Perishable Non-Linear Weibull Kinetic Decay & Pricing Engine
 * Implements exponential half-life valuation and determines the transition threshold
 * between commercial dynamic retail markdown (48h-12h) and emergency shelter micro-donation (<12h).
 * Aligned with MoldSEF Food Safety Standards & UN SDG 12.3.
 */

export class DecayEngine {
  constructor() {
    // Category non-linear sensitivity exponent (alpha) based on kinetic spoilage curves
    this.CATEGORY_ALPHA = {
      dairy: 1.4,      // Rapid bacterial acidification
      bakery: 1.8,     // Starch retrogradation & moisture loss
      produce: 1.2,    // Enzymatic breakdown & cellular respiration
      prepared: 1.9,   // High-risk microbial proliferation (HACCP critical)
      canned: 0.8      // Ultra-slow ambient degradation
    };

    // Category average biomass weights (kg) for CO2e computation
    this.CATEGORY_WEIGHT_KG = {
      dairy: 1.0,      // 1L milk ~ 1.03 kg
      bakery: 0.5,     // 1 baguette ~ 0.5 kg
      produce: 0.5,    // 1 punnet strawberries ~ 0.5 kg
      prepared: 1.2,   // 1 roasted chicken ~ 1.2 kg
      canned: 0.4      // 1 can peas ~ 0.4 kg
    };
  }

  /**
   * Evaluates an inventory item and computes pricing and rescue tier
   * Maximum markdown percentage ceiling is mathematically fixed at 85%
   */
  evaluate(item) {
    const hours = item.hoursRemaining;
    const origPrice = item.originalPrice;
    const shelfLife = item.shelfLifeHours || 72;
    const alpha = this.CATEGORY_ALPHA[item.category] || 1.3;
    const weightKg = item.weightKg || this.CATEGORY_WEIGHT_KG[item.category] || 0.5;

    let status = 'stable';
    let discountPct = 0;
    let currentPrice = origPrice;

    if (hours <= 0) {
      // Expiration reached: STRICT BARRIER against human donation
      status = 'compost';
      discountPct = 100;
      currentPrice = 0.00;
    } else if (hours <= 12) {
      // Emergency Micro-Donation Threshold (< 12 hours)
      status = 'rescue';
      discountPct = 100;
      currentPrice = 0.00; // Free for verified food bank / shelter pickup
    } else if (hours <= 48) {
      // Dynamic Retail Markdown Phase (12h - 48h)
      status = 'markdown';
      const residualRatio = Math.pow(Math.max(0, hours / shelfLife), alpha);
      // Fixed ceiling: exactly 85% maximum markdown
      discountPct = Math.min(85, Math.max(20, Math.round((1 - residualRatio) * 100)));
      currentPrice = parseFloat((origPrice * (1 - discountPct / 100)).toFixed(2));
    } else {
      // Stable shelf-life (> 48h)
      status = 'stable';
      discountPct = 0;
      currentPrice = origPrice;
    }

    // Environmental calculation: 1 kg rescued food avoids 2.5 kg CO2e emissions (FAO / UNEP standard)
    const co2SavedKg = parseFloat((weightKg * (status === 'rescue' ? 2.5 : 0.8)).toFixed(2));

    return {
      ...item,
      weightKg,
      status,
      discountPct,
      currentPrice,
      co2SavedKg,
      statusLabel: this.getStatusLabel(status),
      badgeClass: this.getBadgeClass(status)
    };
  }

  getStatusLabel(status) {
    switch (status) {
      case 'rescue': return '🚨 SALVARE DE URGENȚĂ (<12h)';
      case 'markdown': return '🏷️ REDUCERE DINAMICĂ';
      case 'stable': return '✅ PRODUS PROASPĂT';
      case 'compost': return '♻️ BIO-COMPOSTARE STRICTĂ';
      default: return 'NECUNOSCUT';
    }
  }

  getBadgeClass(status) {
    switch (status) {
      case 'rescue': return 'tag-rescue';
      case 'markdown': return 'tag-markdown';
      case 'stable': return 'tag-stable';
      case 'compost': return 'tag-compost';
      default: return 'tag-markdown';
    }
  }
}
