{{-- Small drawings. $art: bike, box, door, cash, truck --}}
<svg viewBox="0 0 230 180" aria-hidden="true">
@if ($art === 'bike')
    <path d="M8 162H222" stroke="#5d6b86" stroke-width="3"/><circle cx="66" cy="136" r="24" fill="none" stroke="#fff" stroke-width="8"/><circle cx="178" cy="136" r="24" fill="none" stroke="#fff" stroke-width="8"/>
    <path d="M66 136h62l34-46h-12" fill="none" stroke="#19bdaf" stroke-width="11" stroke-linejoin="round"/><path d="M178 136 158 74h-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <rect x="34" y="58" width="58" height="50" rx="6" fill="#ffd91a"/><path d="M34 76h58" stroke="#c79c00" stroke-width="4"/><path d="M92 112h34V98H98Z" fill="#fff"/>
    <path d="M112 98 118 54l26 24" fill="none" stroke="#19bdaf" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><circle cx="124" cy="28" r="17" fill="#ffd91a"/><path d="M124 24h17v9h-17Z" fill="#071631"/>
@elseif ($art === 'box')
    <path d="M10 150Q60 60 112 112T222 40" fill="none" stroke="#071631" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round"/><circle cx="12" cy="150" r="10" fill="#19bdaf"/><circle cx="220" cy="40" r="10" fill="#19bdaf"/>
    <path d="M115 44 169 65 115 86 61 65Z" fill="#fff0a0"/><path d="M61 65 115 86v62l-54-21Z" fill="#ffd91a"/><path d="M169 65 115 86v62l54-21Z" fill="#d6a900"/><path d="M83 56 137 77v16l10-4V73L93 52Z" fill="#fff"/>
@elseif ($art === 'door')
    <path d="M36 172V24h92v148" fill="#ffd91a"/><rect x="48" y="36" width="68" height="136" fill="#d6a900"/><circle cx="106" cy="108" r="5" fill="#071631"/><path d="M14 172h204" stroke="#5d6b86" stroke-width="4"/>
    <path d="M166 172v-64q0-20 18-20t18 20v64Z" fill="#19bdaf"/><circle cx="184" cy="66" r="17" fill="#fff"/><path d="M168 62q0-16 16-16t16 16Z" fill="#ffd91a"/><path d="M178 112h-34" stroke="#19bdaf" stroke-width="12" stroke-linecap="round"/><rect x="118" y="94" width="36" height="32" rx="3" fill="#fff"/><path d="M118 106h36" stroke="#b9c4d8" stroke-width="4"/>
@elseif ($art === 'truck')
    <path d="M4 160H226" stroke="#5d6b86" stroke-width="4"/><rect x="14" y="46" width="122" height="88" rx="6" fill="#ffd91a"/><path d="M14 74h122" stroke="#c79c00" stroke-width="4"/><path d="M140 72h40l32 32v30h-72Z" fill="#19bdaf"/><path d="M152 82h24l20 22h-44Z" fill="#fff"/>
    <rect x="52" y="86" width="46" height="34" rx="3" fill="#fff"/><path d="M60 98h30M60 108h18" stroke="#071631" stroke-width="4"/><circle cx="52" cy="140" r="19" fill="#071631"/><circle cx="52" cy="140" r="8" fill="#fff"/><circle cx="174" cy="140" r="19" fill="#071631"/><circle cx="174" cy="140" r="8" fill="#fff"/>
@else
    <rect x="26" y="70" width="160" height="84" rx="8" fill="#071631" transform="rotate(-9 106 112)"/><rect x="40" y="58" width="160" height="84" rx="8" fill="#ffd91a" transform="rotate(-4 120 100)"/>
    <rect x="48" y="46" width="160" height="84" rx="8" fill="#fff"/><rect x="58" y="56" width="140" height="64" rx="4" fill="none" stroke="#071631" stroke-width="3"/><circle cx="128" cy="88" r="21" fill="#19bdaf"/>
    <text x="128" y="95" text-anchor="middle" font-size="20" font-weight="800" fill="#071631">Rs</text>
@endif
</svg>
