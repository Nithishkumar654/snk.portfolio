// Rig faces left. Pivots are in the same local coordinates as the illustration.
function hikerArtwork() {
  function leg(x,angle) {
    return `<g transform="translate(${x} 101) rotate(${angle})">
      <g class="thigh">
        <path fill="url(#pants)" d="M-11-8L10-8L9 18L6 29L7 43Q2 49-8 45L-9 35L-12 33Z"/>
        <path fill="#101b29" d="M-8 27L6 20L-5 31L5 28L-8 36Z"/>
        <g class="shin" transform="translate(0 41)">
          <path fill="url(#pants)" d="M-8-3L6-2L8 10L5 31L7 35L4 39H-7L-8 31L-6 29Z"/>
          <path fill="#0c1927" d="M-7 24L4 29L-5 28L5 34L-8 32Z"/>
          <g class="boot" transform="translate(0 36)">
            <g class="rear-boot"><path fill="#503528" stroke="#151b25" d="M-7-3H6L7 9L4 11H-14Q-18 7-14 5L-8 3Z"/>
            <path fill="#101826" d="M-16 8H7V12H-16Z"/>
            <path d="M-7 1L-2 2M-10 4L-4 5M-15 7H-8" stroke="#c38249" fill="none"/></g>
          <g class="front">
            <path fill="#583626" d="M-7-3H6L8 9Q0 15-9 9Z"/>
            <path d="M-8 9Q0 12 8 9" fill="none" stroke="#101c29" stroke-width="4"/>
            <path d="M-4 2H4M-5 5H5" stroke="#c88d50"/>
          </g>
          </g>
        </g>
      </g>
    </g>`
  }
  function sleeve(x) {
    return `<g transform="translate(${x} 49)"><g class="sleeve">
      <path fill="url(#coat)" d="M-7-4Q0-13 7-5L9 16L6 19L8 24L4 45L-7 44L-9 35L-8 18Z"/>
      <path fill="#8e3012" d="M-8 18L6 21L-4 22L5 28L-7 23L-4 34L4 30L-6 38Z"/>
      <path fill="#162435" d="M-7 42L5 43L4 51L0 55L-5 53L-7 48Z"/>
    </g></g>`
  }
  return `<svg viewBox="0 0 100 200" aria-hidden="true">
    <defs>
      <linearGradient id="coat"><stop stop-color="#ffbc56"/><stop offset=".26" stop-color="#ff7419"/><stop offset=".75" stop-color="#dc4c09"/><stop offset="1" stop-color="#942f10"/></linearGradient>
      <linearGradient id="pants"><stop stop-color="#516074"/><stop offset=".38" stop-color="#25374b"/><stop offset="1" stop-color="#091424"/></linearGradient>
    </defs>
    <ellipse cx="50" cy="190" rx="39" ry="4" fill="#06102266"/>
    ${leg(60,-6)}${leg(42,5)}
    <g class="torso">
      <path fill="#212e42" d="M31 87H69L70 109L48 113L29 106Z"/>
      <g class="rear-head">
      <path fill="#ae623b" d="M33 15L54 18L54 38H36L37 31L33 30L32 26L29 25Z"/>
      <path fill="#0b1727" d="M31 21L29 16L25 17L30 12L26 11L33 9L30 6L38 7L42 3L43 6L52 4L50 7Q68 9 57 27L59 29L49 30L43 27L40 20L36 23L34 17Z"/>
      <path fill="#374455" d="M31 14L38 8L36 13L47 8L42 14L40 12Z"/>
      </g>
      ${sleeve(69)}
      <path fill="url(#coat)" d="M29 40Q48 29 68 40L73 62L68 80L72 94L68 103L42 102L25 97L28 88L25 67Z"/>
      <path fill="#922d0b" d="M27 81L58 88L31 87L48 95L27 90Z"/>
      <path fill="#ee630e" stroke="#a43809" d="M27 40Q23 27 45 29L66 33L69 43L51 49Z"/>
      <path fill="#ffad41" d="M27 35Q31 25 60 34L43 33L54 38Z"/>
      <path d="M48 45Q20 29 31 63L47 80" fill="none" stroke="#172739" stroke-width="5"/>
      <g class="front">
        <!-- Hood, shoulder straps and the open front of the jacket. -->
        <path fill="#ef6515" d="M28 42Q23 30 36 29L59 28Q76 29 70 43L69 87L72 100L26 99L29 75Z"/>
        <path fill="#ff9632" d="M28 35L41 31L48 50L45 95L32 82L41 84L29 72Z"/>
        <path fill="#a4370d" d="M63 34L51 54L53 99L72 100L61 95L68 86L56 89Z"/>
        <path fill="#13273b" d="M34 35L48 57L63 35Z"/>
        <path d="M48 51V99M32 86L39 78M64 86L57 78" fill="none" stroke="#4f291f" stroke-width="2"/>
        <path d="M30 38Q31 57 36 73M67 37Q62 53 61 73M29 89H69" fill="none" stroke="#1b2c3f" stroke-width="6"/>
        <path d="M35 60H62" stroke="#162838" stroke-width="3"/>
        <rect x="44" y="86" width="9" height="6" rx="1" fill="#879198"/>
        <path fill="#98532e" d="M40 24H56V36L47 43L40 36Z"/>
        <path fill="#df945d" d="M34 15Q48 2 60 16L59 27L51 36H44L35 29Z"/>
        <path fill="#b9653b" d="M55 15L60 15L59 28L51 36L42 33L53 31Z"/>
        <path fill="#101d2b" d="M33 25L30 17L27 17L31 11L28 10L36 8L35 4L43 6L50 2L51 5Q64 4 64 17L61 25L57 21L55 13L47 17L48 13L38 17L36 24Z"/>
        <path fill="#354253" d="M32 14L42 7L40 11L53 7L44 13L43 10Z"/>
        <path d="M37 20L44 21M49 21L56 20M44 30Q47 32 51 29" fill="none" stroke="#452619" stroke-width="1.6"/>
        <g fill="#182838"><circle cx="41" cy="23" r="1.55"/><circle cx="52" cy="23" r="1.55"/></g>
        <path d="M47 23L45 27L48 27" stroke="#974526" fill="none"/>
      </g>
      ${sleeve(26)}
      <g class="pack" stroke="#0c1829" stroke-width="1.5">
        <path d="M44 48L46 39Q49 35 57 40L60 46" fill="none" stroke-width="3"/>
        <path fill="url(#pants)" d="M40 45Q53 37 72 44Q83 52 78 88L69 94L41 90L36 80Z"/>
        <path fill="#22394c" d="M46 51L76 52L77 85L68 90L46 87Z"/>
        <path fill="#314859" d="M39 44Q59 39 76 46L78 55L56 60L44 54Z"/>
        <path fill="#142638" d="M49 66L74 65L73 84L49 83Z"/>
        <path d="M49 50L51 67M70 53L68 66M43 82L40 102M74 81L77 99" stroke-width="3"/>
        <path d="M48 61H53M66 62H71M55 71L68 70" stroke="#b58049"/>
        <path fill="#e5a254" d="M58 50L62 46L65 51Z" stroke="none"/>
      </g>
    </g>
  </svg>`
}
