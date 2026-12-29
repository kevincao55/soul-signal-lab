import React from 'react';

// Living, Blinking, Glossy 3D-Shaded Pop Mart / Designer-Toy Vector Figurines
// Reacts live to: mood ('idle' | 'happy' | 'poked'), crowned (99% luck halo!), and mini mode for shelf/polaroid.

export default function GuardianToyArt({ id, mood = 'idle', crowned = false, size = 210 }) {
  const isHappy = mood === 'happy' || mood === 'poked';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className={`guardian-svg ${mood === 'poked' ? 'toy-squish' : 'toy-breathe'}`}
      aria-label={id}
    >
      <defs>
        {/* Soft glossy toy highlight */}
        <radialGradient id="glossWhite" cx="30%" cy="25%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        {/* Cat Boba gradients */}
        <radialGradient id="catBody" cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="65%" stopColor="#FFE9D6" />
          <stop offset="100%" stopColor="#F8C8A8" />
        </radialGradient>
        <linearGradient id="holoHeadphone" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9AD5" />
          <stop offset="50%" stopColor="#A5B4FC" />
          <stop offset="100%" stopColor="#67E8F9" />
        </linearGradient>

        {/* Jellyfish gradients */}
        <radialGradient id="jellyDome" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#C7D2FE" />
          <stop offset="75%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </radialGradient>

        {/* Grumpy Bunny gradients */}
        <radialGradient id="bunnyFur" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F5FFF9" />
          <stop offset="65%" stopColor="#CFFAE6" />
          <stop offset="100%" stopColor="#86EFAC" />
        </radialGradient>
        <linearGradient id="heartHolo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF6B9D" />
          <stop offset="100%" stopColor="#FF9E64" />
        </linearGradient>

        {/* Secret Aurora Dragon-Cat gradients */}
        <linearGradient id="auroraBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF8DC" />
          <stop offset="38%" stopColor="#FBCFE8" />
          <stop offset="72%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
        <linearGradient id="goldCrown" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow on toy stand */}
      <ellipse cx="120" cy="214" rx="58" ry="11" fill="rgba(30, 20, 50, 0.12)" />

      {/* 99% Luck Halo Crown when fed */}
      {crowned && (
        <g className="toy-float-slow">
          <ellipse
            cx="120"
            cy="22"
            rx="34"
            ry="7"
            fill="none"
            stroke="url(#goldCrown)"
            strokeWidth="4.5"
          />
          <circle cx="80" cy="22" r="3" fill="#FBBF24" />
          <circle cx="160" cy="22" r="3" fill="#F472B6" />
        </g>
      )}

      {/* ================= 1. 暴富奶茶猫 (BOBA LUCKY CAT) ================= */}
      {id === 'cat_boba' && (
        <g>
          {/* Headphone headband */}
          <path
            d="M 52 108 C 52 46, 188 46, 188 108"
            fill="none"
            stroke="url(#holoHeadphone)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Cat Ears */}
          <path d="M 68 88 L 62 46 L 102 68 Z" fill="url(#catBody)" stroke="#F4B694" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 73 80 L 70 57 L 93 70 Z" fill="#FFA6C9" />
          <path d="M 172 88 L 178 46 L 138 68 Z" fill="url(#catBody)" stroke="#F4B694" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 167 80 L 170 57 L 147 70 Z" fill="#FFA6C9" />

          {/* Chubby Vinyl Body */}
          <ellipse cx="120" cy="166" rx="54" ry="44" fill="url(#catBody)" />
          {/* Chubby Vinyl Head */}
          <ellipse cx="120" cy="112" rx="64" ry="52" fill="url(#catBody)" />
          {/* Specular PVC gloss on forehead */}
          <ellipse cx="96" cy="82" rx="22" ry="10" fill="url(#glossWhite)" transform="rotate(-14 96 82)" />

          {/* Translucent Iridescent Ear Cups */}
          <rect x="42" y="94" width="22" height="36" rx="11" fill="url(#holoHeadphone)" />
          <rect x="176" y="94" width="22" height="36" rx="11" fill="url(#holoHeadphone)" />
          <rect x="47" y="100" width="6" height="16" rx="3" fill="rgba(255,255,255,0.6)" />
          <rect x="181" y="100" width="6" height="16" rx="3" fill="rgba(255,255,255,0.6)" />

          {/* Cute Cheeks */}
          <ellipse cx="80" cy="126" rx="12" ry="7" fill="#FF85A9" opacity={isHappy ? '0.65' : '0.42'} />
          <ellipse cx="160" cy="126" rx="12" ry="7" fill="#FF85A9" opacity={isHappy ? '0.65' : '0.42'} />

          {/* Eyes (Blink or Happy > <) */}
          {isHappy ? (
            <g stroke="#2D1E2F" strokeWidth="4" strokeLinecap="round" fill="none">
              <path d="M 86 110 L 98 116 L 86 122" />
              <path d="M 154 110 L 142 116 L 154 122" />
            </g>
          ) : (
            <g className="toy-blink">
              <circle cx="94" cy="114" r="9.5" fill="#231926" />
              <circle cx="91" cy="110" r="3.4" fill="#FFFFFF" />
              <circle cx="97" cy="117" r="1.6" fill="#FFFFFF" />
              <circle cx="146" cy="114" r="9.5" fill="#231926" />
              <circle cx="143" cy="110" r="3.4" fill="#FFFFFF" />
              <circle cx="149" cy="117" r="1.6" fill="#FFFFFF" />
            </g>
          )}

          {/* :3 Mouth & Whiskers */}
          <path d="M 110 124 Q 115 131 120 124 Q 125 131 130 124" fill="none" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="116,119 124,119 120,123" fill="#FF7EA5" />

          {/* Glowing Boba Milk Tea Cup held in Paws */}
          <g transform="translate(96, 152)">
            <rect x="20" y="-12" width="7" height="20" rx="3" fill="#FF5D8F" transform="rotate(10 23 -2)" />
            <path d="M 6 6 L 42 6 L 37 48 Q 24 52 11 48 Z" fill="#FDE6C4" stroke="#EAB676" strokeWidth="2.2" />
            <path d="M 3 4 Q 24 -2 45 4 L 44 10 L 4 10 Z" fill="#FFFFFF" stroke="#FF85A9" strokeWidth="2" />
            {/* Cute Boba Pearls */}
            <circle cx="16" cy="40" r="4" fill="#4A2C2A" />
            <circle cx="25" cy="42" r="4" fill="#4A2C2A" />
            <circle cx="33" cy="39" r="3.8" fill="#4A2C2A" />
            <circle cx="21" cy="33" r="3.5" fill="#4A2C2A" />
          </g>
          {/* Little Paws */}
          <ellipse cx="98" cy="172" rx="13" ry="10" fill="#FFFDF9" stroke="#F4C7A6" strokeWidth="2" />
          <ellipse cx="142" cy="172" rx="13" ry="10" fill="#FFFDF9" stroke="#F4C7A6" strokeWidth="2" />
        </g>
      )}

      {/* ================= 2. 社恐水晶水母 (STARLIGHT JELLY) ================= */}
      {id === 'jelly_star' && (
        <g className="toy-float-slow">
          {/* Translucent Floating Tentacles */}
          <path d="M 80 144 Q 68 175 82 198" fill="none" stroke="#A5B4FC" strokeWidth="9" strokeLinecap="round" opacity="0.82" />
          <path d="M 104 148 Q 98 182 108 206" fill="none" stroke="#C4B5FD" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
          <path d="M 136 148 Q 144 182 132 206" fill="none" stroke="#93C5FD" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
          <path d="M 160 144 Q 172 175 158 198" fill="none" stroke="#F0ABFC" strokeWidth="9" strokeLinecap="round" opacity="0.82" />

          {/* Tiny Golden Star Crown */}
          <path d="M 104 54 L 109 36 L 120 46 L 131 36 L 136 54 Z" fill="url(#goldCrown)" stroke="#FFF3B0" strokeWidth="1.5" />

          {/* Crystal Glossy Jelly Dome */}
          <path
            d="M 54 134 C 54 64, 186 64, 186 134 C 186 154, 162 158, 148 150 C 134 158, 106 158, 92 150 C 78 158, 54 154, 54 134 Z"
            fill="url(#jellyDome)"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.5"
          />
          <ellipse cx="92" cy="92" rx="22" ry="12" fill="url(#glossWhite)" transform="rotate(-24 92 92)" />

          {/* Blush & Dreamy Eyes */}
          <ellipse cx="84" cy="126" rx="11" ry="6" fill="#F472B6" opacity="0.45" />
          <ellipse cx="156" cy="126" rx="11" ry="6" fill="#F472B6" opacity="0.45" />

          {isHappy ? (
            <g stroke="#1E1B4B" strokeWidth="3.8" strokeLinecap="round" fill="none">
              <path d="M 88 118 Q 96 108 104 118" />
              <path d="M 136 118 Q 144 108 152 118" />
            </g>
          ) : (
            <g className="toy-blink">
              <circle cx="96" cy="115" r="9.5" fill="#1E1B4B" />
              <circle cx="93" cy="111" r="3.5" fill="#FFFFFF" />
              <circle cx="99" cy="118" r="1.7" fill="#A5F3FC" />
              <circle cx="144" cy="115" r="9.5" fill="#1E1B4B" />
              <circle cx="141" cy="111" r="3.5" fill="#FFFFFF" />
              <circle cx="147" cy="118" r="1.7" fill="#A5F3FC" />
            </g>
          )}
          <circle cx="120" cy="125" r="3.5" fill="#312E81" opacity="0.7" />

          {/* Orbiting Pastel Bubbles */}
          <circle cx="46" cy="84" r="9" fill="rgba(255,255,255,0.65)" stroke="#C7D2FE" strokeWidth="1.5" />
          <circle cx="194" cy="108" r="7" fill="rgba(255,255,255,0.65)" stroke="#F0ABFC" strokeWidth="1.5" />
          <circle cx="186" cy="68" r="4.5" fill="#FDE047" />
        </g>
      )}

      {/* ================= 3. 发疯厌世兔 (MOODY HEART BUNNY) ================= */}
      {id === 'bunny_grumpy' && (
        <g>
          {/* Long Quirky Bunny Ears (Right ear floppy!) */}
          <ellipse cx="90" cy="54" rx="17" ry="42" fill="url(#bunnyFur)" stroke="#86EFAC" strokeWidth="2.5" transform="rotate(-10 90 54)" />
          <ellipse cx="90" cy="56" rx="8" ry="26" fill="#FBCFE8" transform="rotate(-10 90 56)" />
          <ellipse cx="154" cy="58" rx="17" ry="40" fill="url(#bunnyFur)" stroke="#86EFAC" strokeWidth="2.5" transform="rotate(24 154 58)" />
          <ellipse cx="154" cy="60" rx="8" ry="24" fill="#FBCFE8" transform="rotate(24 154 60)" />

          {/* Body & Head */}
          <ellipse cx="120" cy="168" rx="48" ry="40" fill="url(#bunnyFur)" />
          <ellipse cx="120" cy="116" rx="60" ry="48" fill="url(#bunnyFur)" />
          <ellipse cx="95" cy="90" rx="20" ry="9" fill="url(#glossWhite)" transform="rotate(-16 95 90)" />

          {/* Sassy Brows + Shiny Eyes */}
          <ellipse cx="82" cy="128" rx="11" ry="6.5" fill="#FB7185" opacity="0.45" />
          <ellipse cx="158" cy="128" rx="11" ry="6.5" fill="#FB7185" opacity="0.45" />

          {isHappy ? (
            <g fill="#FF4D8D">
              <text x="84" y="122" fontSize="20">♥</text>
              <text x="138" y="122" fontSize="20">♥</text>
            </g>
          ) : (
            <g>
              <g className="toy-blink">
                <circle cx="95" cy="116" r="9.5" fill="#18181B" />
                <circle cx="92" cy="112" r="3.4" fill="#FFF" />
                <circle cx="145" cy="116" r="9.5" fill="#18181B" />
                <circle cx="142" cy="112" r="3.4" fill="#FFF" />
              </g>
              {/* Quirky Grumpy Eyebrows */}
              <path d="M 82 102 L 106 107" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 158 102 L 134 107" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          )}

          {/* Cute Little Fang Grin */}
          <path d="M 106 129 Q 120 123 134 129" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
          <polygon points="124,127 129,127 127,133" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />

          {/* Glowing Holographic Heart Cushion */}
          <path
            d="M 120 198 C 96 184, 86 168, 96 156 C 104 148, 114 152, 120 160 C 126 152, 136 148, 144 156 C 154 168, 144 184, 120 198 Z"
            fill="url(#heartHolo)"
            stroke="#FFF"
            strokeWidth="2.2"
          />
          <ellipse cx="94" cy="174" rx="12" ry="9" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
          <ellipse cx="146" cy="174" rx="12" ry="9" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
        </g>
      )}

      {/* ================= 4. 隐藏款 · 欧皇极光龙猫 (AURORA SECRET) ================= */}
      {id === 'dragon_secret' && (
        <g className="toy-float-slow">
          {/* Holographic Aurora Wings */}
          <path d="M 74 142 C 26 112, 22 158, 52 174 C 60 178, 72 170, 78 160 Z" fill="url(#holoHeadphone)" opacity="0.9" stroke="#FFF" strokeWidth="2" />
          <path d="M 166 142 C 214 112, 218 158, 188 174 C 180 178, 168 170, 162 160 Z" fill="url(#holoHeadphone)" opacity="0.9" stroke="#FFF" strokeWidth="2" />

          {/* Golden Mini Horns */}
          <path d="M 86 68 Q 76 42 94 46 Q 98 58 98 66 Z" fill="url(#goldCrown)" />
          <path d="M 154 68 Q 164 42 146 46 Q 142 58 142 66 Z" fill="url(#goldCrown)" />

          {/* Cat-Dragon Ears */}
          <path d="M 68 92 L 58 56 L 96 72 Z" fill="url(#auroraBody)" stroke="#F9A8D4" strokeWidth="2" />
          <path d="M 172 92 L 182 56 L 144 72 Z" fill="url(#auroraBody)" stroke="#93C5FD" strokeWidth="2" />

          {/* Pearlescent Body & Head */}
          <ellipse cx="120" cy="166" rx="52" ry="42" fill="url(#auroraBody)" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
          <ellipse cx="120" cy="112" rx="62" ry="50" fill="url(#auroraBody)" stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
          <ellipse cx="96" cy="84" rx="24" ry="11" fill="url(#glossWhite)" transform="rotate(-14 96 84)" />

          {/* Starry Eyes */}
          <ellipse cx="82" cy="126" rx="12" ry="6.5" fill="#F472B6" opacity="0.52" />
          <ellipse cx="158" cy="126" rx="12" ry="6.5" fill="#F472B6" opacity="0.52" />
          {isHappy ? (
            <g fill="#F59E0B">
              <text x="85" y="121" fontSize="20">★</text>
              <text x="137" y="121" fontSize="20">★</text>
            </g>
          ) : (
            <g className="toy-blink">
              <circle cx="95" cy="114" r="10" fill="#1E1B4B" />
              <circle cx="92" cy="110" r="3.8" fill="#FEF08A" />
              <circle cx="99" cy="118" r="1.8" fill="#FFFFFF" />
              <circle cx="145" cy="114" r="10" fill="#1E1B4B" />
              <circle cx="142" cy="110" r="3.8" fill="#FEF08A" />
              <circle cx="149" cy="118" r="1.8" fill="#FFFFFF" />
            </g>
          )}
          <path d="M 111 124 Q 115.5 130 120 124 Q 124.5 130 129 124" fill="none" stroke="#312E81" strokeWidth="3" strokeLinecap="round" />

          {/* Sparkling Golden Diamond Star Held in Paws */}
          <polygon
            points="120,144 128,162 146,166 132,178 136,196 120,186 104,196 108,178 94,166 112,162"
            fill="url(#goldCrown)"
            stroke="#FFFBEB"
            strokeWidth="2.2"
          />
          <ellipse cx="96" cy="172" rx="12" ry="9" fill="#FFF8EE" />
          <ellipse cx="144" cy="172" rx="12" ry="9" fill="#FFF8EE" />

          {/* Orbiting Secret Sparkles */}
          <text x="34" y="64" fontSize="18" fill="#F59E0B">✦</text>
          <text x="190" y="72" fontSize="15" fill="#EC4899">✦</text>
          <text x="194" y="198" fontSize="14" fill="#38BDF8">✦</text>
        </g>
      )}
    </svg>
  );
}
