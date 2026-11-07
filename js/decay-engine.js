/**
 * NutriRescue: Perishable Non-Linear Decay & Pricing Engine
 * Implements exponential half-life valuation and determines the transition threshold
 * between commercial dynamic markdown and emergency shelter micro-donation.
 */

export class DecayEngine {
  constructor() {
    // Category non-linear sensitivity exponent (alpha)
    this.CATEGORY_ALPHA = {
      dairy: 1.4,
      bakery: 1.8,
      produce: 1.2,
      prepared: 1.9,
      canned: 0.8
    };
  }

  /**
   * Evaluates an inventory item and computes pricing and rescue tier
   */
  evaluate(item) {
    const hours = item.hoursRemaining;
    const origPrice = item.originalPrice;
    const shelfLife = item.shelfLifeHours || 72;
    const alpha = this.CATEGORY_ALPHA[item.category] || 1.3;

    let status = 'stable';
    let discountPct = 0;
    let currentPrice = origPrice;

    if (hours <= 0) {
      status = 'compost';
      discountPct = 100;
      currentPrice = 0.00;
    } else if (hours <= 12) {
      // Emergency Micro-Donation Threshold (< 12 hours)
      status = 'rescue';
      discountPct = 100;
      currentPrice = 0.00; // Free for shelter pickup
    } else if (hours <= 48) {
      // Dynamic Markdown Phase (12h - 48h)
      status = 'markdown';
      const residualRatio = Math.pow(Math.max(0, hours / shelfLife), alpha);
      discountPct = Math.min(80, Math.max(20, Math.round((1 - residualRatio) * 100)));
      currentPrice = parseFloat((origPrice * (1 - discountPct / 100)).toFixed(2));
    } else {
      status = 'stable';
      discountPct = 0;
      currentPrice = origPrice;
    }

    // Environmental metrics: 1 rescued meal ~= 2.5 kg CO2e saved
    const co2SavedKg = status === 'rescue' ? 2.5 : 0.8;

    return {
      ...item,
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
      case 'rescue': return '🚨 EMERGENCY RESCUE (<12h)';
      case 'markdown': return '🏷️ DYNAMIC MARKDOWN';
      case 'stable': return '✅ SAFE / FRESH';
      case 'compost': return '♻️ BIO-COMPOST ONLY';
      default: return 'UNKNOWN';
    }
  }

  getBadgeClass(status) {
    switch (status) {
      case 'rescue': return 'tag-rescue';
      case 'markdown': return 'tag-markdown';
      case 'stable': return 'tag-stable';
      default: return 'tag-markdown';
    }
  }
}
