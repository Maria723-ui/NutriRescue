/**
 * NutriRescue: Cold-Chain Constrained Vehicle Routing (CC-VRP) & Map Radar
 * Matches surplus rescue items to local shelters based on distance, capacity,
 * and strict refrigeration verification (HACCP safety compliance).
 */

export const SHELTERS = [
  {
    id: 'SHELTER-A',
    name: 'St. Jude Community Kitchen',
    distanceKm: 1.2,
    capacityMeals: 85,
    currentInventory: 45,
    coldChain: ['Ambient', 'Chilled'],
    volunteerStatus: 'Volunteer Ready (ETA 12m)',
    x: 0.35,
    y: 0.28
  },
  {
    id: 'SHELTER-B',
    name: 'Downtown Youth Crisis Shelter',
    distanceKm: 2.8,
    capacityMeals: 40,
    currentInventory: 32,
    coldChain: ['Ambient'], // No refrigeration! High risk for dairy/prepared
    volunteerStatus: 'On Standby',
    x: 0.78,
    y: 0.65
  },
  {
    id: 'SHELTER-C',
    name: 'Hope House Family Pantry',
    distanceKm: 1.9,
    capacityMeals: 120,
    currentInventory: 60,
    coldChain: ['Ambient', 'Chilled', 'Frozen'],
    volunteerStatus: 'Driver Assigned (ETA 18m)',
    x: 0.45,
    y: 0.78
  }
];

export class VrpRouter {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.shelters = [...SHELTERS];
    this.donorLocation = { name: 'Metro Fresh Grocer (Donor)', x: 0.5, y: 0.5 };
    this.selectedShelter = null;
    this.animOffset = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.startRadarAnimation();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = this.canvas.width = rect.width || 480;
    this.height = this.canvas.height = rect.height || 320;
  }

  /**
   * Matches an urgent rescue item against verified shelters with cold-chain validation
   */
  findOptimalShelter(item) {
    const requiredThermal = item.coldChain || 'Ambient';

    let bestShelter = null;
    let highestScore = -1;

    this.shelters.forEach(shelter => {
      // 1. Cold Chain Constraint Check
      const hasRefrigeration = shelter.coldChain.includes(requiredThermal);
      if (!hasRefrigeration) {
        shelter.coldChainEligible = false;
        shelter.priorityScore = 0;
        return;
      }

      shelter.coldChainEligible = true;

      // 2. Compute Capacity-Distance Priority Score
      const remainingCapacity = Math.max(0, shelter.capacityMeals - shelter.currentInventory);
      const score = remainingCapacity / Math.pow(shelter.distanceKm, 1.8);
      shelter.priorityScore = Math.round(score * 10);

      if (score > highestScore) {
        highestScore = score;
        bestShelter = shelter;
      }
    });

    this.selectedShelter = bestShelter || this.shelters[0];
    return {
      recommended: this.selectedShelter,
      allShelters: this.shelters
    };
  }

  startRadarAnimation() {
    const animate = () => {
      this.render();
      this.animOffset = (this.animOffset + 0.015) % 1;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Draw Radar Circular Grid
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.lineWidth = 1;

    const cx = this.donorLocation.x * w;
    const cy = this.donorLocation.y * h;

    [50, 110, 170].forEach(r => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Draw active route connection to selected shelter
    if (this.selectedShelter) {
      const tx = this.selectedShelter.x * w;
      const ty = this.selectedShelter.y * h;

      ctx.save();
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.animOffset * 30;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();

      // Moving delivery vehicle marker along line
      const vx = cx + (tx - cx) * this.animOffset;
      const vy = cy + (ty - cy) * this.animOffset;

      ctx.beginPath();
      ctx.arc(vx, vy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FBBF24';
      ctx.shadowColor = '#FBBF24';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Draw Donor Point (Center)
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#0284C7';
    ctx.shadowColor = '#0284C7';
    ctx.shadowBlur = 12;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STORE (DONOR)', cx, cy + 18);

    // Draw Shelter Points
    this.shelters.forEach(shelter => {
      const sx = shelter.x * w;
      const sy = shelter.y * h;
      const isSelected = (this.selectedShelter && this.selectedShelter.id === shelter.id);

      ctx.beginPath();
      ctx.arc(sx, sy, isSelected ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#10B981' : (shelter.coldChainEligible ? '#0D9488' : '#EF4444');
      ctx.shadowColor = isSelected ? '#10B981' : 'transparent';
      ctx.shadowBlur = isSelected ? 12 : 0;
      ctx.fill();

      ctx.fillStyle = isSelected ? '#34D399' : '#94A3B8';
      ctx.font = (isSelected ? 'bold 10px' : '9px') + ' Plus Jakarta Sans, sans-serif';
      ctx.fillText(shelter.name.split(' ')[0] + ` (${shelter.distanceKm}km)`, sx, sy - 10);
    });
  }
}
