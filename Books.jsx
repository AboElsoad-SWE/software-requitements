import React from "react";
export default function Books() {
  return (
    <svg className="books" viewBox="0 0 245 112" fill="none" aria-hidden="true">
      <ellipse cx="128" cy="95" rx="86" ry="9" fill="#e7e4da" />
      <g
        stroke="#242d35"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {["#32475a", "#ffbd45", "#fb704f"].map((color, i) => (
          <g
            key={color}
            transform={
              "translate(" +
              [52, 38, 50][i] +
              " " +
              [51, 32, 12][i] +
              ") rotate(" +
              [-3, 4, -4][i] +
              " 70 20)"
            }
          >
            <path
              d="M5 22L48 1L144 9L144 29L100 50L6 43Q-5 32 5 22Z"
              fill={color}
            />
            <path d="M5 22L100 30L144 9M100 30Q94 39 100 50" />
            <path
              d="M102 33L143 13Q139 20 143 26L102 46Q98 40 102 33Z"
              fill="#fffdf1"
            />
            <path
              d="M106 37L134 23M109 40L126 32"
              strokeWidth=".9"
              stroke="#a5a096"
            />
            <path
              d="M18 27L18 40M23 28V40M83 33V45M35 35L70 38"
              stroke="#fff5dc"
              strokeWidth="2.5"
            />
            {i === 2 && (
              <>
                <path d="M37 15L54 7L106 11L89 19Z" fill="#fff8e9" />
                <path d="M53 13L85 15" strokeWidth="1.4" />
                <path d="M117 31L127 26L136 43L129 42L125 48Z" fill="#f85d45" />
              </>
            )}
          </g>
        ))}
        <path d="M20 50L8 47M27 37L18 26M42 29L39 17M211 61L223 55M212 75L230 76" />
        <path
          d="M200 8Q200 22 215 23Q201 25 200 39Q197 25 185 23Q198 21 200 8Z M21 71Q22 81 32 82Q22 84 21 94Q19 84 10 82Q20 80 21 71Z"
          fill="#ffca53"
        />
      </g>
    </svg>
  );
}
