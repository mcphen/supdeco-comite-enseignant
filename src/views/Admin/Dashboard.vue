<template>
  <section class="wrap">
    <h1>Tableau de bord</h1>

    <div class="kpis">
      <div class="kpi">
        <div class="label">Candidats inscrits</div>
        <div class="value">128</div>
      </div>
      <div class="kpi">
        <div class="label">Dossiers soumis</div>
        <div class="value">96</div>
      </div>
      <div class="kpi">
        <div class="label">Entretiens programmés</div>
        <div class="value">34</div>
      </div>
      <div class="kpi">
        <div class="label">Décisions finales</div>
        <div class="value">18 / 7</div>
        <div class="hint">Retenus / Rejetés</div>
      </div>
    </div>

    <div class="charts">
      <div class="card">
        <h2>Statuts des dossiers</h2>
        <svg viewBox="0 0 100 60" width="100%" height="160">
          <rect x="10" y="20" width="12" :height="bar(20)" fill="#60a5fa" />
          <rect x="30" y="20" width="12" :height="bar(35)" fill="#34d399" />
          <rect x="50" y="20" width="12" :height="bar(15)" fill="#fbbf24" />
          <rect x="70" y="20" width="12" :height="bar(10)" fill="#f87171" />
        </svg>
        <div class="legend">
          <span class="dot" style="background:#60a5fa"></span>Nouveaux
          <span class="dot" style="background:#34d399"></span>Soumis
          <span class="dot" style="background:#fbbf24"></span>Entretiens
          <span class="dot" style="background:#f87171"></span>Rejetés
        </div>
      </div>
      <div class="card">
        <h2>Répartition retenus/rejetés</h2>
        <div class="pie">
          <svg viewBox="0 0 32 32" width="160" height="160">
            <circle r="16" cx="16" cy="16" fill="#e5e7eb" />
            <circle r="16" cx="16" cy="16" fill="transparent" stroke="#34d399" stroke-width="32" stroke-dasharray="65 35" transform="rotate(-90 16 16)" />
          </svg>
          <div class="pie-label">65% retenus</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
function bar(v:number){ return v }
</script>

<style scoped>
.wrap { display:grid; gap: 16px; }
.kpis { display:grid; grid-template-columns: repeat(4, minmax(140px,1fr)); gap: 12px; }
.kpi { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:4px; }
.kpi .label { color:#666; font-size: 12px; }
.kpi .value { font-size: 24px; font-weight: 700; }
.kpi .hint { color:#666; font-size: 12px; }
.charts { display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:8px; }
.legend { display:flex; gap:12px; align-items:center; flex-wrap: wrap; font-size: 12px; color:#444 }
.dot { width:8px; height:8px; border-radius: 999px; display:inline-block; margin-right:4px; }
.pie { position: relative; display:flex; justify-content:center; align-items:center }
.pie-label { position:absolute; font-weight:600 }
@media (max-width: 900px){ .kpis { grid-template-columns: repeat(2, 1fr) } .charts { grid-template-columns: 1fr } }
</style>
