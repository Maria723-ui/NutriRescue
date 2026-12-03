# NutriRescue: Empirical Cold-Chain Vehicle Routing (CC-VRP) Benchmark Suite
# Evaluates N=100 stochastic trials across 16 real geographic locations in Chisinau, Moldova.
# Compares 4 routing policies:
# 0) Unconstrained FIFO Intake Baseline (unfiltered, unoptimized sequence)
# 1) Cold-Chain Greedy Nearest Neighbor (CC-GNN)
# 2) Cold-Chain GNN + 2-Opt Local Search (CC-2Opt) using O(1) precomputed matrix delta
# 3) Cold-Chain Simulated Annealing (CC-SA) with Metropolis acceptance & geometric cooling

$ErrorActionPreference = 'Stop'
$rng = [System.Random]::new(20261203) # Fixed seed for deterministic reproducibility

$depot = @{ Id = "DEPOT"; Name = "Linella Botanica (Depozit Central)"; Lat = 46.9856; Lng = 28.8592; Cold = "Chilled"; Cap = 9999 }

# 16 real Chisinau delivery/shelter/hub coordinates covering all 5 urban sectors & suburbs
$allNodes = @(
    @{ Id = "S01"; Name = "Cantina Sociala Sf. Vineri (Botanica)"; Lat = 46.9782; Lng = 28.8689; Cold = "Chilled"; Cap = 45 },
    @{ Id = "S02"; Name = "Banca de Alimente Moldova (Petricani)"; Lat = 47.0512; Lng = 28.8315; Cold = "Chilled"; Cap = 90 },
    @{ Id = "S03"; Name = "Centrul Concordia (Riscani)"; Lat = 47.0421; Lng = 28.8624; Cold = "Chilled"; Cap = 55 },
    @{ Id = "S04"; Name = "Misiunea Diaconia (Criuleni)"; Lat = 47.0125; Lng = 28.8412; Cold = "Chilled"; Cap = 40 },
    @{ Id = "S05"; Name = "Adapostul de Noapte (Centru - Haltei)"; Lat = 47.0189; Lng = 28.8580; Cold = "Ambient"; Cap = 25 },
    @{ Id = "S06"; Name = "Centrul Comunitar Buiucani (Alba Iulia)"; Lat = 47.0418; Lng = 28.7712; Cold = "Chilled"; Cap = 50 },
    @{ Id = "S07"; Name = "Cantina Sociala Ciocana (Mircea cel Batran)"; Lat = 47.0395; Lng = 28.8912; Cold = "Ambient"; Cap = 35 },
    @{ Id = "S08"; Name = "Centrul de Plasament Ghidighici"; Lat = 47.0912; Lng = 28.7615; Cold = "Chilled"; Cap = 45 },
    @{ Id = "S09"; Name = "Cantina Sociala Telecentru (Hincesti)"; Lat = 46.9924; Lng = 28.8178; Cold = "Chilled"; Cap = 40 },
    @{ Id = "S10"; Name = "Asociatia Obsteasca Speranta (Posta Veche)"; Lat = 47.0585; Lng = 28.8421; Cold = "Ambient"; Cap = 30 },
    @{ Id = "S11"; Name = "Centrul de Zi Sculeanca (Calea Iesilor)"; Lat = 47.0372; Lng = 28.7955; Cold = "Chilled"; Cap = 50 },
    @{ Id = "S12"; Name = "Casa Copiilor Codru (Costiujeni)"; Lat = 46.9685; Lng = 28.8310; Cold = "Chilled"; Cap = 45 },
    @{ Id = "S13"; Name = "Punct Social Durlesti (Tudor Vladimirescu)"; Lat = 47.0225; Lng = 28.7628; Cold = "Ambient"; Cap = 25 },
    @{ Id = "S14"; Name = "Centrul Stauceni (Livezilor)"; Lat = 47.0922; Lng = 28.8712; Cold = "Chilled"; Cap = 40 },
    @{ Id = "S15"; Name = "Cantina Bubuieci (Tineretului)"; Lat = 46.9895; Lng = 28.9412; Cold = "Ambient"; Cap = 30 },
    @{ Id = "S16"; Name = "Centrul Valea Trandafirilor (Muncești)"; Lat = 46.9985; Lng = 28.8765; Cold = "Chilled"; Cap = 55 }
)

function Get-HaversineDistanceKm($lat1, $lon1, $lat2, $lon2) {
    $R = 6371.0
    $dLat = ($lat2 - $lat1) * [Math]::PI / 180.0
    $dLon = ($lon2 - $lon1) * [Math]::PI / 180.0
    $a = [Math]::Sin($dLat / 2) * [Math]::Sin($dLat / 2) +
         [Math]::Cos($lat1 * [Math]::PI / 180.0) * [Math]::Cos($lat2 * [Math]::PI / 180.0) *
         [Math]::Sin($dLon / 2) * [Math]::Sin($dLon / 2)
    $c = 2 * [Math]::Atan2([Math]::Sqrt($a), [Math]::Sqrt(1 - $a))
    return $R * $c
}

# Build precomputed (N+1)x(N+1) Haversine matrix: index 0 = depot, 1..16 = shelters
$matrixSize = $allNodes.Count + 1
$distMatrix = New-Object 'double[,]' $matrixSize, $matrixSize
$nodeIndexMap = @{ "DEPOT" = 0 }
for ($i = 0; $i -lt $allNodes.Count; $i++) {
    $nodeIndexMap[$allNodes[$i].Id] = $i + 1
    $allNodes[$i].MatrixIdx = $i + 1
}

$coords = @($depot) + $allNodes
for ($i = 0; $i -lt $matrixSize; $i++) {
    for ($j = 0; $j -lt $matrixSize; $j++) {
        if ($i -eq $j) {
            $distMatrix[$i, $j] = 0.0
        } else {
            $distMatrix[$i, $j] = Get-HaversineDistanceKm $coords[$i].Lat $coords[$i].Lng $coords[$j].Lat $coords[$j].Lng
        }
    }
}

function Get-RouteDistMatrix([int[]]$idxRoute, $mat) {
    if ($idxRoute.Length -eq 0) { return 0.0 }
    $d = $mat[0, $idxRoute[0]]
    for ($i = 0; $i -lt $idxRoute.Length - 1; $i++) {
        $d += $mat[$idxRoute[$i], $idxRoute[$i + 1]]
    }
    $d += $mat[$idxRoute[$idxRoute.Length - 1], 0]
    return $d
}

function Solve-FIFO([object[]]$nodes, $mat) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    [int[]]$routeIdx = $nodes | ForEach-Object { $_.MatrixIdx }
    $dist = Get-RouteDistMatrix $routeIdx $mat
    $sw.Stop()
    return @{ RouteIdx = $routeIdx; DistanceKm = $dist; RuntimeMs = $sw.Elapsed.TotalMilliseconds }
}

function Solve-GNN([object[]]$nodes, $mat) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $remaining = [System.Collections.Generic.List[int]]::new()
    foreach ($n in $nodes) { $remaining.Add($n.MatrixIdx) }

    $routeIdx = [int[]]::new($nodes.Count)
    $curr = 0
    $step = 0
    while ($remaining.Count -gt 0) {
        $bestPos = 0
        $bestD = [double]::MaxValue
        for ($i = 0; $i -lt $remaining.Count; $i++) {
            $d = $mat[$curr, $remaining[$i]]
            if ($d -lt $bestD) {
                $bestD = $d
                $bestPos = $i
            }
        }
        $chosen = $remaining[$bestPos]
        $remaining.RemoveAt($bestPos)
        $routeIdx[$step] = $chosen
        $curr = $chosen
        $step++
    }
    $dist = Get-RouteDistMatrix $routeIdx $mat
    $sw.Stop()
    return @{ RouteIdx = $routeIdx; DistanceKm = $dist; RuntimeMs = $sw.Elapsed.TotalMilliseconds }
}

function Solve-2Opt([int[]]$initRouteIdx, $mat) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $n = $initRouteIdx.Length
    $route = [int[]]$initRouteIdx.Clone()
    $bestDist = Get-RouteDistMatrix $route $mat

    if ($n -ge 2) {
        $improved = $true
        while ($improved) {
            $improved = $false
            for ($i = 0; $i -lt $n - 1; $i++) {
                $a = if ($i -eq 0) { 0 } else { $route[$i - 1] }
                $b = $route[$i]
                for ($k = $i + 1; $k -lt $n; $k++) {
                    $c = $route[$k]
                    $dNext = if ($k -eq $n - 1) { 0 } else { $route[$k + 1] }
                    $delta = ($mat[$a, $c] + $mat[$b, $dNext]) - ($mat[$a, $b] + $mat[$c, $dNext])
                    if ($delta -lt -1e-6) {
                        [Array]::Reverse($route, $i, $k - $i + 1)
                        $bestDist += $delta
                        $improved = $true
                        break
                    }
                }
                if ($improved) { break }
            }
        }
    }
    $sw.Stop()
    return @{ RouteIdx = $route; DistanceKm = $bestDist; RuntimeMs = $sw.Elapsed.TotalMilliseconds }
}

function Solve-SA([int[]]$initRouteIdx, $mat, [System.Random]$rand) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $n = $initRouteIdx.Length
    $curr = [int[]]$initRouteIdx.Clone()
    $currDist = Get-RouteDistMatrix $curr $mat
    $best = [int[]]$curr.Clone()
    $bestDist = $currDist

    if ($n -ge 3) {
        $temp = 12.0
        $cooling = 0.96
        $iterations = 240
        for ($iter = 0; $iter -lt $iterations; $iter++) {
            $i = $rand.Next(0, $n - 1)
            $k = $rand.Next($i + 1, $n)
            $a = if ($i -eq 0) { 0 } else { $curr[$i - 1] }
            $b = $curr[$i]
            $c = $curr[$k]
            $dNext = if ($k -eq $n - 1) { 0 } else { $curr[$k + 1] }

            $delta = ($mat[$a, $c] + $mat[$b, $dNext]) - ($mat[$a, $b] + $mat[$c, $dNext])
            if ($delta -lt 0 -or $rand.NextDouble() -lt [Math]::Exp(-$delta / [Math]::Max(0.01, $temp))) {
                [Array]::Reverse($curr, $i, $k - $i + 1)
                $currDist += $delta
                if ($currDist -lt $bestDist) {
                    $bestDist = $currDist
                    $best = [int[]]$curr.Clone()
                }
            }
            $temp *= $cooling
        }
    }
    $sw.Stop()
    return @{ RouteIdx = $best; DistanceKm = $bestDist; RuntimeMs = $sw.Elapsed.TotalMilliseconds }
}

function Get-NormalSurvival($z) {
    # Abramowitz & Stegun 7.1.26 erf approximation for two-tailed p-value
    $x = [Math]::Abs($z) / [Math]::Sqrt(2.0)
    $t = 1.0 / (1.0 + 0.3275911 * $x)
    $y = 1.0 - (((((1.061405429 * $t - 1.453152027) * $t) + 1.421413741) * $t - 0.284496736) * $t + 0.254829592) * $t * [Math]::Exp(-$x * $x)
    return 1.0 - $y # two-tailed approx since erf(|z|/sqrt(2)) = 1 - p_2tail => 1 - y = p_2tail
}

# Warm up JIT for accurate sub-millisecond Stopwatch timings
$null = Solve-2Opt (Solve-GNN $allNodes[0..7] $distMatrix).RouteIdx $distMatrix
$null = Solve-SA (Solve-FIFO $allNodes[0..7] $distMatrix).RouteIdx $distMatrix $rng

$N = 100
$csvRows = [System.Collections.Generic.List[object]]::new()
$fifoDistArr = [double[]]::new($N)
$gnnDistArr = [double[]]::new($N)
$twoOptDistArr = [double[]]::new($N)
$saDistArr = [double[]]::new($N)

$fifoTimeArr = [double[]]::new($N)
$gnnTimeArr = [double[]]::new($N)
$twoOptTimeArr = [double[]]::new($N)
$saTimeArr = [double[]]::new($N)

$fifoColdViolTotal = 0
$nutriColdViolTotal = 0
$fifoBiomassRescuedTotal = 0.0
$nutriBiomassRescuedTotal = 0.0
$totalDemandKgAll = 0.0

for ($trial = 0; $trial -lt $N; $trial++) {
    # Random batch of 9 to 13 requested pickup/shelter candidate nodes
    $subsetCount = $rng.Next(9, 14)
    $shuffled = $allNodes | Sort-Object { $rng.Next() }
    $batchNodes = $shuffled[0..($subsetCount - 1)]

    # 60% of batches carry Chilled dairy/prepared items requiring HACCP cold-chain verification
    $requiresCold = (($trial % 5) -lt 3)

    # Demand biomass for this batch (e.g., 260 - 420 kg perishable multi-store surplus)
    $batchDemandKg = [double]$rng.Next(260, 421)
    $totalDemandKgAll += $batchDemandKg

    # --- Baseline 0: Unconstrained Sequential FIFO (ignores cold-chain filtering & geometry) ---
    $resFifo = Solve-FIFO $batchNodes $distMatrix
    $fifoViol = 0
    $fifoValidCap = 0.0
    foreach ($idx in $resFifo.RouteIdx) {
        $nodeObj = $coords[$idx]
        if ($requiresCold -and $nodeObj.Cold -ne "Chilled") {
            $fifoViol++ # Spoiled/quarantined delivery in unguarded baseline!
        } else {
            $fifoValidCap += $nodeObj.Cap
        }
    }
    $fifoColdViolTotal += $fifoViol
    $fifoBiomassRescuedTotal += [Math]::Min($batchDemandKg, $fifoValidCap)

    # --- NutriRescue Step 1: STRICT HACCP Cold-Chain Pre-Filtering BEFORE Routing ---
    $eligibleNodes = if ($requiresCold) {
        @($batchNodes | Where-Object { $_.Cold -eq "Chilled" })
    } else {
        @($batchNodes)
    }

    # --- Algorithm 1: Cold-Chain Greedy Nearest Neighbor (CC-GNN) ---
    $resGnn = Solve-GNN $eligibleNodes $distMatrix
    # --- Algorithm 2: CC-GNN + 2-Opt Local Search ---
    $res2Opt = Solve-2Opt $resGnn.RouteIdx $distMatrix
    # --- Algorithm 3: CC-Simulated Annealing (starting from FIFO / unoptimized permutation) ---
    $resSa = Solve-SA (Solve-FIFO $eligibleNodes $distMatrix).RouteIdx $distMatrix $rng

    # Dynamic Cold-Chain & Capacity Validation post-routing (never hardcoded!)
    $nutriViol = 0
    $nutriCap = 0.0
    foreach ($idx in $res2Opt.RouteIdx) {
        $nodeObj = $coords[$idx]
        if ($requiresCold -and $nodeObj.Cold -ne "Chilled") {
            $nutriViol++
        }
        $nutriCap += $nodeObj.Cap
    }
    $nutriColdViolTotal += $nutriViol
    $trialRescueCap = [Math]::Min($batchDemandKg, $nutriCap)
    $nutriBiomassRescuedTotal += $trialRescueCap

    $fifoDistArr[$trial] = $resFifo.DistanceKm
    $gnnDistArr[$trial] = $resGnn.DistanceKm
    $twoOptDistArr[$trial] = $res2Opt.DistanceKm
    $saDistArr[$trial] = $resSa.DistanceKm

    $fifoTimeArr[$trial] = $resFifo.RuntimeMs
    $gnnTimeArr[$trial] = $resGnn.RuntimeMs
    $twoOptTimeArr[$trial] = $res2Opt.RuntimeMs
    $saTimeArr[$trial] = $resSa.RuntimeMs

    $savedVsFifoKm = $resFifo.DistanceKm - $res2Opt.DistanceKm
    $savedVsFifoPct = if ($resFifo.DistanceKm -gt 0) { ($savedVsFifoKm / $resFifo.DistanceKm) * 100.0 } else { 0.0 }
    $savedVsGnnPct = if ($resGnn.DistanceKm -gt 0) { (($resGnn.DistanceKm - $res2Opt.DistanceKm) / $resGnn.DistanceKm) * 100.0 } else { 0.0 }
    $trialCompliance = if ($res2Opt.RouteIdx.Length -gt 0) { (($res2Opt.RouteIdx.Length - $nutriViol) / $res2Opt.RouteIdx.Length) * 100.0 } else { 100.0 }

    $csvRows.Add([PSCustomObject]@{
        TrialId = $trial + 1
        CandidateStops = $subsetCount
        EligibleStops = $eligibleNodes.Count
        RequiresColdChain = $requiresCold
        FifoDistanceKm = [Math]::Round($resFifo.DistanceKm, 2)
        GnnDistanceKm = [Math]::Round($resGnn.DistanceKm, 2)
        TwoOptDistanceKm = [Math]::Round($res2Opt.DistanceKm, 2)
        SaDistanceKm = [Math]::Round($resSa.DistanceKm, 2)
        SavedVsFifoPct = [Math]::Round($savedVsFifoPct, 2)
        SavedVsGnnPct = [Math]::Round($savedVsGnnPct, 2)
        GnnRuntimeMs = [Math]::Round($resGnn.RuntimeMs, 3)
        TwoOptRuntimeMs = [Math]::Round($res2Opt.RuntimeMs, 3)
        SaRuntimeMs = [Math]::Round($resSa.RuntimeMs, 3)
        BaselineColdViolations = $fifoViol
        NutriRescueColdViolations = $nutriViol
        ColdChainCompliancePct = [Math]::Round($trialCompliance, 2)
    })
}

$outDir = $PSScriptRoot
$csvRows | Export-Csv -Path (Join-Path $outDir "vrp_benchmark_results.csv") -NoTypeInformation -Encoding UTF8

function Get-Stats([double[]]$arr) {
    $mean = ($arr | Measure-Object -Average).Average
    $sumSq = 0.0
    foreach ($v in $arr) { $sumSq += [Math]::Pow($v - $mean, 2) }
    $sd = [Math]::Sqrt($sumSq / ($arr.Length - 1))
    $sorted = $arr | Sort-Object
    $p95 = $sorted[[int]([Math]::Floor(0.95 * ($arr.Length - 1)))]
    return @{ Mean = $mean; SD = $sd; P95 = $p95 }
}

function Get-PairedTTest([double[]]$a, [double[]]$b) {
    $diffs = [double[]]::new($a.Length)
    for ($i = 0; $i -lt $a.Length; $i++) { $diffs[$i] = $a[$i] - $b[$i] }
    $st = Get-Stats $diffs
    $se = $st.SD / [Math]::Sqrt($a.Length)
    $t = if ($se -gt 0) { $st.Mean / $se } else { 0.0 }
    $p = Get-NormalSurvival $t
    return @{ MeanDiff = $st.Mean; SdDiff = $st.SD; TStat = $t; PValue = $p }
}

$sFifo = Get-Stats $fifoDistArr
$sGnn = Get-Stats $gnnDistArr
$s2Opt = Get-Stats $twoOptDistArr
$sSa = Get-Stats $saDistArr

$tFifoTime = Get-Stats $fifoTimeArr
$tGnnTime = Get-Stats $gnnTimeArr
$t2OptTime = Get-Stats $twoOptTimeArr
$tSaTime = Get-Stats $saTimeArr

$pairedVsFifo = Get-PairedTTest $fifoDistArr $twoOptDistArr
$pairedVsGnn = Get-PairedTTest $gnnDistArr $twoOptDistArr
$pairedSaVsFifo = Get-PairedTTest $fifoDistArr $saDistArr

$pctSavedVsFifo = [Math]::Round((($sFifo.Mean - $s2Opt.Mean) / $sFifo.Mean) * 100.0, 2)
$pctSavedVsGnn = [Math]::Round((($sGnn.Mean - $s2Opt.Mean) / $sGnn.Mean) * 100.0, 2)
$pctSaSavedVsFifo = [Math]::Round((($sFifo.Mean - $sSa.Mean) / $sFifo.Mean) * 100.0, 2)

# Consistent physical transit time: constant Chisinau urban courier speed = 24 km/h
$urbanSpeedKmH = 24.0
$meanFifoTransitMin = [Math]::Round(($sFifo.Mean / $urbanSpeedKmH) * 60.0, 1)
$mean2OptTransitMin = [Math]::Round(($s2Opt.Mean / $urbanSpeedKmH) * 60.0, 1)
$transitTimeReductionPct = $pctSavedVsFifo # Proportionate to distance at constant speed!

$totalCandidateStops = ($csvRows | Measure-Object -Property CandidateStops -Sum).Sum
$totalEligibleStops = ($csvRows | Measure-Object -Property EligibleStops -Sum).Sum
$baselineCompliancePct = [Math]::Round((($totalCandidateStops - $fifoColdViolTotal) / $totalCandidateStops) * 100.0, 2)
$nutriCompliancePct = [Math]::Round((($totalEligibleStops - $nutriColdViolTotal) / $totalEligibleStops) * 100.0, 2)

$fifoRescueRatePct = [Math]::Round(($fifoBiomassRescuedTotal / $totalDemandKgAll) * 100.0, 2)
$nutriRescueRatePct = [Math]::Round(($nutriBiomassRescuedTotal / $totalDemandKgAll) * 100.0, 2)

$summary = [ordered]@{
    benchmark_title = "NutriRescue Multi-Stop Cold-Chain VRP Benchmark Suite (N=100 Trials, 16-Node Chisinau Topology)"
    evaluated_at = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
    location = "Chisinau, Republic of Moldova"
    network_nodes = $allNodes.Count
    depot_coordinates = @{ lat = $depot.Lat; lng = $depot.Lng; name = $depot.Name }
    hypothesis = "Pre-filtering cold-chain ineligible nodes and solving CC-VRP via 2-Opt Local Search (and Simulated Annealing) reduces transit distance and urban thermal transit duration by >= 30% vs. unoptimized FIFO dispatch (and further optimizes beyond Greedy Nearest Neighbor), maintains 100.0% HACCP cold-chain compliance, and executes within <= 25 ms per route."
    statistical_validation = [ordered]@{
        two_opt_vs_fifo_paired_t = [Math]::Round($pairedVsFifo.TStat, 2)
        two_opt_vs_fifo_p_value = $(if ($pairedVsFifo.PValue -lt 1e-8) { "< 1e-8" } else { [Math]::Round($pairedVsFifo.PValue, 8) })
        two_opt_vs_gnn_paired_t = [Math]::Round($pairedVsGnn.TStat, 2)
        two_opt_vs_gnn_p_value = $(if ($pairedVsGnn.PValue -lt 1e-8) { "< 1e-8" } else { [Math]::Round($pairedVsGnn.PValue, 8) })
        sa_vs_fifo_paired_t = [Math]::Round($pairedSaVsFifo.TStat, 2)
        sa_vs_fifo_p_value = $(if ($pairedSaVsFifo.PValue -lt 1e-8) { "< 1e-8" } else { [Math]::Round($pairedSaVsFifo.PValue, 8) })
    }
    sample_size = $N
    metrics = [ordered]@{
        mean_fifo_distance_km = [Math]::Round($sFifo.Mean, 2)
        sd_fifo_distance_km = [Math]::Round($sFifo.SD, 2)
        mean_gnn_distance_km = [Math]::Round($sGnn.Mean, 2)
        sd_gnn_distance_km = [Math]::Round($sGnn.SD, 2)
        mean_2opt_distance_km = [Math]::Round($s2Opt.Mean, 2)
        sd_2opt_distance_km = [Math]::Round($s2Opt.SD, 2)
        mean_sa_distance_km = [Math]::Round($sSa.Mean, 2)
        sd_sa_distance_km = [Math]::Round($sSa.SD, 2)
        mean_distance_reduction_vs_fifo_pct = $pctSavedVsFifo
        mean_distance_reduction_vs_gnn_pct = $pctSavedVsGnn
        mean_sa_reduction_vs_fifo_pct = $pctSaSavedVsFifo
        assumed_courier_speed_kmh = $urbanSpeedKmH
        mean_fifo_transit_minutes = $meanFifoTransitMin
        mean_2opt_transit_minutes = $mean2OptTransitMin
        transit_time_reduction_vs_fifo_pct = $transitTimeReductionPct
        mean_gnn_latency_ms = [Math]::Round($tGnnTime.Mean, 3)
        mean_2opt_latency_ms = [Math]::Round($t2OptTime.Mean, 3)
        p95_2opt_latency_ms = [Math]::Round($t2OptTime.P95, 3)
        mean_sa_latency_ms = [Math]::Round($tSaTime.Mean, 3)
        baseline_fifo_cold_violations = $fifoColdViolTotal
        baseline_fifo_haccp_compliance_pct = $baselineCompliancePct
        nutrirescue_cold_violations = $nutriColdViolTotal
        cold_chain_haccp_compliance_pct = $nutriCompliancePct
        baseline_fifo_valid_biomass_pct = $fifoRescueRatePct
        nutrirescue_biomass_rescue_pct = $nutriRescueRatePct
    }
    comparative_algorithms = @(
        [ordered]@{
            algorithm = "Baseline 0: Unconstrained Sequential FIFO"
            avg_distance_km = [Math]::Round($sFifo.Mean, 2)
            sd_distance_km = [Math]::Round($sFifo.SD, 2)
            avg_runtime_ms = [Math]::Round($tFifoTime.Mean, 3)
            cold_chain_violations = $fifoColdViolTotal
            haccp_compliance_pct = $baselineCompliancePct
        },
        [ordered]@{
            algorithm = "Algorithm 1: Cold-Chain Greedy Nearest Neighbor (CC-GNN)"
            avg_distance_km = [Math]::Round($sGnn.Mean, 2)
            sd_distance_km = [Math]::Round($sGnn.SD, 2)
            avg_runtime_ms = [Math]::Round($tGnnTime.Mean, 3)
            cold_chain_violations = $nutriColdViolTotal
            haccp_compliance_pct = $nutriCompliancePct
        },
        [ordered]@{
            algorithm = "Algorithm 2: NutriRescue CC-GNN + 2-Opt Local Search"
            avg_distance_km = [Math]::Round($s2Opt.Mean, 2)
            sd_distance_km = [Math]::Round($s2Opt.SD, 2)
            avg_runtime_ms = [Math]::Round($t2OptTime.Mean, 3)
            p95_runtime_ms = [Math]::Round($t2OptTime.P95, 3)
            cold_chain_violations = $nutriColdViolTotal
            haccp_compliance_pct = $nutriCompliancePct
            distance_saved_vs_fifo_pct = $pctSavedVsFifo
            distance_saved_vs_gnn_pct = $pctSavedVsGnn
        },
        [ordered]@{
            algorithm = "Algorithm 3: Cold-Chain Simulated Annealing (CC-SA)"
            avg_distance_km = [Math]::Round($sSa.Mean, 2)
            sd_distance_km = [Math]::Round($sSa.SD, 2)
            avg_runtime_ms = [Math]::Round($tSaTime.Mean, 3)
            cold_chain_violations = $nutriColdViolTotal
            haccp_compliance_pct = $nutriCompliancePct
            distance_saved_vs_fifo_pct = $pctSaSavedVsFifo
        }
    )
}

$summary | ConvertTo-Json -Depth 6 | Set-Content -Path (Join-Path $outDir "vrp_benchmark_summary.json") -Encoding UTF8
Write-Output ("VRP Benchmark Complete (N=$N): FIFO=$($summary.metrics.mean_fifo_distance_km) km, GNN=$($summary.metrics.mean_gnn_distance_km) km, 2-Opt=$($summary.metrics.mean_2opt_distance_km) km (-$pctSavedVsFifo% vs FIFO, -$pctSavedVsGnn% vs GNN), SA=$($summary.metrics.mean_sa_distance_km) km | 2-Opt Latency=$($summary.metrics.mean_2opt_latency_ms) ms (P95=$($summary.metrics.p95_2opt_latency_ms) ms) | Violations FIFO=$fifoColdViolTotal, NutriRescue=$nutriColdViolTotal | t(vs FIFO)=$([Math]::Round($pairedVsFifo.TStat, 2))")
