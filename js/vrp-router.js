/**
 * NutriRescue: Cold-Chain Constrained Vehicle Routing (CC-VRP)
 * Implements real Chișinău GPS coordinates, geodesic Haversine distance matrix,
 * strict HACCP refrigeration filtering, FIFO baseline comparison,
 * Greedy Nearest Neighbor (CC-GNN), 2-Opt Local Search, and Simulated Annealing (CC-SA).
 */

export const CHIȘINĂU_SHELTERS = [
  {
    id: 'SHELTER-1',
    name: 'Cantina Socială „Sfânta Vineri” (Botanica)',
    address: 'bd. Dacia 34, Chișinău',
    lat: 46.9782,
    lng: 28.8689,
    distanceKm: 1.1,
    capacityKg: 90,
    currentInventoryKg: 42,
    coldChain: ['Ambient', 'Chilled'],
    volunteerStatus: 'Curier Activ (ETA 6 min)',
    x: 0.62,
    y: 0.72
  },
  {
    id: 'SHELTER-2',
    name: 'Banca de Alimente Moldova (Petricani)',
    address: 'str. Petricani 17, Chișinău',
    lat: 47.0512,
    lng: 28.8315,
    distanceKm: 7.6,
    capacityKg: 240,
    currentInventoryKg: 95,
    coldChain: ['Ambient', 'Chilled', 'Frozen'],
    volunteerStatus: 'Depozit Pregătit (ETA 18 min)',
    x: 0.36,
    y: 0.22
  },
  {
    id: 'SHELTER-3',
    name: 'Centrul Social „Concordia” (Rîșcani)',
    address: 'str. Alecu Russo 11, Chișinău',
    lat: 47.0421,
    lng: 28.8624,
    distanceKm: 6.3,
    capacityKg: 120,
    currentInventoryKg: 54,
    coldChain: ['Ambient', 'Chilled', 'Frozen'],
    volunteerStatus: 'Șofer Disponibil (ETA 15 min)',
    x: 0.66,
    y: 0.28
  },
  {
    id: 'SHELTER-4',
    name: 'Misiunea Socială „Diaconia” (Criuleni)',
    address: 'str. Criuleni 22, Chișinău',
    lat: 47.0125,
    lng: 28.8412,
    distanceKm: 3.3,
    capacityKg: 85,
    currentInventoryKg: 35,
    coldChain: ['Ambient', 'Chilled'],
    volunteerStatus: 'Voluntar pe Traseu (ETA 10 min)',
    x: 0.44,
    y: 0.48
  },
  {
    id: 'SHELTER-5',
    name: 'Adăpostul de Noapte (Centru - Haltei)',
    address: 'str. Haltei 2, Chișinău',
    lat: 47.0189,
    lng: 28.8580,
    distanceKm: 3.7,
    capacityKg: 50,
    currentInventoryKg: 20,
    coldChain: ['Ambient'], // STRICT HACCP BARRIER: NO REFRIGERATION!
    volunteerStatus: 'Punct Primire Ambient',
    x: 0.54,
    y: 0.43
  },
  {
    id: 'SHELTER-6',
    name: 'Centrul Comunitar Buiucani (Alba Iulia)',
    address: 'str. Alba Iulia 75, Chișinău',
    lat: 47.0418,
    lng: 28.7712,
    distanceKm: 9.1,
    capacityKg: 110,
    currentInventoryKg: 48,
    coldChain: ['Ambient', 'Chilled'],
    volunteerStatus: 'Curier Disponibil (ETA 22 min)',
    x: 0.16,
    y: 0.30
  },
  {
    id: 'SHELTER-7',
    name: 'Cantina Socială Ciocana (M. cel Bătrân)',
    address: 'bd. Mircea cel Bătrân 18, Chișinău',
    lat: 47.0395,
    lng: 28.8912,
    distanceKm: 6.5,
    capacityKg: 70,
    currentInventoryKg: 30,
    coldChain: ['Ambient'], // Ambient-only shelter in Ciocana
    volunteerStatus: 'Recepție Panificație/Conserve',
    x: 0.84,
    y: 0.32
  },
  {
    id: 'SHELTER-8',
    name: 'Cantina Socială Telecentru (Hîncești)',
    address: 'șos. Hîncești 58, Chișinău',
    lat: 46.9924,
    lng: 28.8178,
    distanceKm: 3.2,
    capacityKg: 80,
    currentInventoryKg: 32,
    coldChain: ['Ambient', 'Chilled'],
    volunteerStatus: 'Voluntar Pregătit (ETA 9 min)',
    x: 0.31,
    y: 0.58
  }
];

export class VrpRouter {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.shelters = JSON.parse(JSON.stringify(CHIȘINĂU_SHELTERS));
    this.donorLocation = {
      id: 'DEPOT',
      name: 'Linella Botanica (Depozit)',
      lat: 46.9856,
      lng: 28.8592,
      x: 0.52,
      y: 0.63
    };

    // Recompute exact Haversine distanceKm from depot to each shelter
    this.shelters.forEach(s => {
      s.distanceKm = parseFloat(this.haversineDistance(this.donorLocation.lat, this.donorLocation.lng, s.lat, s.lng).toFixed(2));
    });

    this.selectedShelter = null;
    this.activeRouteStops = [];
    this.activeRouteMetric = null;
    this.animOffset = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.startRadarAnimation();
  }

  resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = this.canvas.width = rect.width || 480;
    this.height = this.canvas.height = rect.height || 320;
  }

  haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371.0;
    const dLat = (lat2 - lat1) * Math.PI / 180.0;
    const dLon = (lon2 - lon1) * Math.PI / 180.0;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180.0) * Math.cos(lat2 * Math.PI / 180.0) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /**
   * Matches an urgent rescue item against shelters with strict HACCP cold-chain & capacity validation.
   * Never falls back to an ineligible or unrefrigerated shelter.
   */
  findOptimalShelter(item) {
    const requiredThermal = item.coldChain || 'Ambient';
    const itemWeight = item.weightKg || 1.0;

    let bestShelter = null;
    let highestScore = -1;

    this.shelters.forEach(shelter => {
      const hasRefrigeration = shelter.coldChain.includes(requiredThermal);
      if (!hasRefrigeration) {
        shelter.coldChainEligible = false;
        shelter.priorityScore = 0;
        shelter.ineligibilityReason = `Lipsă lanț frigorific (${requiredThermal})`;
        return;
      }

      const remainingCapacity = Math.max(0, shelter.capacityKg - shelter.currentInventoryKg);
      if (remainingCapacity < itemWeight) {
        shelter.coldChainEligible = false;
        shelter.priorityScore = 0;
        shelter.ineligibilityReason = 'Capacitate de stocare epuizată (Plin)';
        return;
      }

      shelter.coldChainEligible = true;
      shelter.ineligibilityReason = null;

      // Multi-Criteria Priority: (RemainingCapacity / Distance^1.6)
      const dist = Math.max(0.4, shelter.distanceKm);
      const score = remainingCapacity / Math.pow(dist, 1.6);
      shelter.priorityScore = Math.round(score * 10);

      if (score > highestScore) {
        highestScore = score;
        bestShelter = shelter;
      }
    });

    if (bestShelter) {
      this.selectedShelter = bestShelter;
      return {
        recommended: bestShelter,
        allShelters: this.shelters,
        coldChainViolationPrevented: false
      };
    }

    this.selectedShelter = null;
    return {
      recommended: null,
      allShelters: this.shelters,
      coldChainViolationPrevented: true,
      quarantineReason: `Niciun adăpost cu refrigerare (${requiredThermal}) și capacitate liberă disponibil.`
    };
  }

  occupyShelterCapacity(shelterId, weightKg) {
    const shelter = this.shelters.find(s => s.id === shelterId);
    if (shelter) {
      shelter.currentInventoryKg = parseFloat(Math.min(shelter.capacityKg, shelter.currentInventoryKg + weightKg).toFixed(1));
      return shelter;
    }
    return null;
  }

  releaseShelterCapacity(shelterId, weightKg = 10) {
    const shelter = this.shelters.find(s => s.id === shelterId);
    if (shelter) {
      shelter.currentInventoryKg = parseFloat(Math.max(0, shelter.currentInventoryKg - weightKg).toFixed(1));
      return shelter;
    }
    return null;
  }

  calcRouteDistance(route) {
    if (!route || route.length === 0) return 0;
    let d = 0;
    let curr = this.donorLocation;
    for (const stop of route) {
      d += this.haversineDistance(curr.lat, curr.lng, stop.lat, stop.lng);
      curr = stop;
    }
    d += this.haversineDistance(curr.lat, curr.lng, this.donorLocation.lat, this.donorLocation.lng);
    return d;
  }

  /**
   * Solves Inventory-Aware Multi-Stop Cold-Chain VRP across eligible Chișinău shelters.
   * Allocates only the shelters needed to absorb active rescue inventory weights (batchDemandKg),
   * strictly respecting HACCP refrigeration before running 'gnn', '2opt', or 'sa'.
   */
  optimizeMultiStopBatch(algorithm = '2opt', requiresCold = true, activeInventory = []) {
    const t0 = performance.now();

    const rescueItems = (activeInventory || []).filter(i => i.status === 'rescue');
    const batchDemandKg = rescueItems.length > 0
      ? parseFloat(rescueItems.reduce((sum, i) => sum + (i.weightKg || 1.0), 0).toFixed(2))
      : 0;
    const batchNeedsCold = requiresCold || rescueItems.some(i => i.coldChain === 'Chilled');

    // Step 1: Strictly pre-filter eligible nodes BEFORE routing
    const eligibleAll = this.shelters.filter(s => {
      const hasCold = !batchNeedsCold || s.coldChain.includes('Chilled');
      const hasCap = (s.capacityKg - s.currentInventoryKg) >= 1.0;
      return hasCold && hasCap;
    });

    // Step 2: Inventory-aware capacity allocation (select stops needed for active rescue batch)
    let eligible = [];
    let allocatedCapacityKg = 0;
    if (batchDemandKg > 0) {
      const ranked = [...eligibleAll].sort((a, b) => {
        const scoreA = (a.capacityKg - a.currentInventoryKg) / Math.pow(Math.max(0.4, a.distanceKm), 1.6);
        const scoreB = (b.capacityKg - b.currentInventoryKg) / Math.pow(Math.max(0.4, b.distanceKm), 1.6);
        return scoreB - scoreA;
      });
      for (const s of ranked) {
        eligible.push(s);
        allocatedCapacityKg += Math.max(0, s.capacityKg - s.currentInventoryKg);
        if (allocatedCapacityKg >= batchDemandKg && eligible.length >= Math.min(2, ranked.length)) {
          break;
        }
      }
    } else {
      eligible = eligibleAll;
      allocatedCapacityKg = eligibleAll.reduce((sum, s) => sum + Math.max(0, s.capacityKg - s.currentInventoryKg), 0);
    }
    allocatedCapacityKg = parseFloat(allocatedCapacityKg.toFixed(1));

    if (eligible.length < 2) {
      this.activeRouteStops = eligible;
      return {
        algorithm,
        stops: eligible,
        batchDemandKg,
        allocatedCapacityKg,
        totalDistanceKm: parseFloat(this.calcRouteDistance(eligible).toFixed(2)),
        fifoDistanceKm: parseFloat(this.calcRouteDistance(eligible).toFixed(2)),
        savedVsFifoPct: 0,
        runtimeMs: parseFloat((performance.now() - t0).toFixed(2)),
        coldChainViolations: 0
      };
    }

    // Baseline 0: Unoptimized FIFO order (shuffled non-geometric intake order)
    const fifoStops = [...eligible].sort((a, b) => a.id.localeCompare(b.id) * -1);
    const fifoDistanceKm = this.calcRouteDistance(fifoStops);

    // Algorithm 1: Greedy Nearest Neighbor
    const gnnStops = [];
    const remaining = [...eligible];
    let curr = this.donorLocation;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestD = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = this.haversineDistance(curr.lat, curr.lng, remaining[i].lat, remaining[i].lng);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      const nextStop = remaining.splice(bestIdx, 1)[0];
      gnnStops.push(nextStop);
      curr = nextStop;
    }

    let finalStops = [...gnnStops];

    if (algorithm === '2opt') {
      let bestDist = this.calcRouteDistance(finalStops);
      let improved = true;
      while (improved) {
        improved = false;
        for (let i = 0; i < finalStops.length - 1; i++) {
          for (let k = i + 1; k < finalStops.length; k++) {
            const candidate = [
              ...finalStops.slice(0, i),
              ...finalStops.slice(i, k + 1).reverse(),
              ...finalStops.slice(k + 1)
            ];
            const candDist = this.calcRouteDistance(candidate);
            if (candDist < bestDist - 0.001) {
              finalStops = candidate;
              bestDist = candDist;
              improved = true;
              break;
            }
          }
          if (improved) break;
        }
      }
    } else if (algorithm === 'sa') {
      // Algorithm 3: Simulated Annealing (Metropolis acceptance + geometric cooling)
      let current = [...gnnStops];
      let currentDist = this.calcRouteDistance(current);
      let best = [...current];
      let bestDist = currentDist;
      let temp = 8.0;
      const cooling = 0.96;

      for (let iter = 0; iter < 240; iter++) {
        const i = Math.floor(Math.random() * (current.length - 1));
        const k = i + 1 + Math.floor(Math.random() * (current.length - 1 - i));
        const candidate = [
          ...current.slice(0, i),
          ...current.slice(i, k + 1).reverse(),
          ...current.slice(k + 1)
        ];
        const candDist = this.calcRouteDistance(candidate);
        const delta = candDist - currentDist;
        if (delta < 0 || Math.random() < Math.exp(-delta / Math.max(0.01, temp))) {
          current = candidate;
          currentDist = candDist;
          if (currentDist < bestDist) {
            best = [...current];
            bestDist = currentDist;
          }
        }
        temp *= cooling;
      }
      finalStops = best;
    }

    const totalDistanceKm = this.calcRouteDistance(finalStops);
    const runtimeMs = performance.now() - t0;
    const savedVsFifoPct = fifoDistanceKm > 0 ? ((fifoDistanceKm - totalDistanceKm) / fifoDistanceKm) * 100 : 0;

    // Verify 0 cold-chain violations dynamically
    const coldChainViolations = finalStops.filter(s => batchNeedsCold && !s.coldChain.includes('Chilled')).length;

    this.activeRouteStops = finalStops;
    this.activeRouteMetric = {
      algorithm,
      stops: finalStops,
      batchDemandKg,
      allocatedCapacityKg,
      totalDistanceKm: parseFloat(totalDistanceKm.toFixed(2)),
      fifoDistanceKm: parseFloat(fifoDistanceKm.toFixed(2)),
      savedVsFifoPct: parseFloat(savedVsFifoPct.toFixed(1)),
      runtimeMs: parseFloat(runtimeMs.toFixed(2)),
      coldChainViolations
    };

    return this.activeRouteMetric;
  }

  clearMultiStopRoute() {
    this.activeRouteStops = [];
    this.activeRouteMetric = null;
  }

  startRadarAnimation() {
    const animate = () => {
      this.render();
      this.animOffset = (this.animOffset + 0.012) % 1;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!ctx || w === 0 || h === 0) return;

    ctx.clearRect(0, 0, w, h);

    const cx = this.donorLocation.x * w;
    const cy = this.donorLocation.y * h;

    // 1. Radar Range Rings
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 1;
    [50, 105, 165].forEach(r => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 2. Draw Multi-Stop Optimized Loop if active, otherwise direct recommended link
    if (this.activeRouteStops && this.activeRouteStops.length > 0) {
      const points = [
        { x: cx, y: cy },
        ...this.activeRouteStops.map(s => ({ x: s.x * w, y: s.y * h })),
        { x: cx, y: cy }
      ];

      ctx.save();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -this.animOffset * 28;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.restore();

      // Numbered stop badges
      this.activeRouteStops.forEach((stop, idx) => {
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.arc(stop.x * w + 10, stop.y * h - 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(String(idx + 1), stop.x * w + 10, stop.y * h - 7);
      });
    } else if (this.selectedShelter) {
      const tx = this.selectedShelter.x * w;
      const ty = this.selectedShelter.y * h;

      ctx.save();
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.animOffset * 28;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const px = cx + (tx - cx) * this.animOffset;
      const py = cy + (ty - cy) * this.animOffset;
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Draw Chișinău Shelters
    this.shelters.forEach(shelter => {
      const sx = shelter.x * w;
      const sy = shelter.y * h;
      const isSelected = this.selectedShelter && this.selectedShelter.id === shelter.id;
      const isInBatch = this.activeRouteStops.some(s => s.id === shelter.id);
      const isFull = shelter.currentInventoryKg >= shelter.capacityKg;
      const hasRefrig = shelter.coldChain.includes('Chilled');

      if (isSelected || isInBatch) {
        ctx.strokeStyle = isInBatch ? 'rgba(56, 189, 248, 0.45)' : 'rgba(16, 185, 129, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 13 + this.animOffset * 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isFull ? '#6B7280' : (hasRefrig ? '#10B981' : '#F59E0B');
      ctx.beginPath();
      ctx.arc(sx, sy, (isSelected || isInBatch) ? 7.5 : 5.5, 0, Math.PI * 2);
      ctx.fill();

      const shortLabel = shelter.name.replace(/Cantina Socială |Centrul Social |Centrul Comunitar |Misiunea Socială |Banca de Alimente /g, '').split('(')[0].trim().slice(0, 14);
      ctx.fillStyle = (isSelected || isInBatch) ? '#FFFFFF' : '#94A3B8';
      ctx.font = (isSelected || isInBatch) ? 'bold 10px system-ui' : '9px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(shortLabel, sx, sy + 17);
    });

    // 4. Central Depot
    ctx.fillStyle = '#3B82F6';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#93C5FD';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Linella Botanica (Depozit)', cx, cy - 13);
  }
}
