import { type Chapter } from "./course";

export function Illustration({ chapter }: { chapter: Chapter }) {
  return (
    <svg
      className="mt-[1.05rem] -ml-4 block h-auto w-[94%] max-w-[384px] laptop:max-w-[340px] tablet:col-start-2 tablet:row-start-2 tablet:m-0 tablet:max-h-[6.75rem] tablet:w-full tiny:hidden squeezed:hidden"
      viewBox="0 0 420 246"
      fill="none"
      stroke="var(--art-teal-34)"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        fill="var(--art-green-94)"
        stroke="none"
        d="M44 216C20 171 48 132 91 125 90 32 182 22 217 65 262-13 377 37 355 126 421 131 417 204 381 216Z"
      />
      {chapter === "tomorrow" ? (
        <g stroke="var(--art-green-75)" strokeWidth="2">
          <path d="M221 214v-114h143v114M236 215v-88h112v88" fill="var(--art-lime-97)" />
          <path d="m206 96 86-49 88 49v8H206Zm47-8 39-22 40 22Z" fill="var(--art-green-85)" />
          <path
            d="M217 104v8h151v-8m-140 8h18v9h-18zm110 0h18v9h-18zm-106 9v80h10v-80m100 0v80h10v-80M264 213v-46a28 28 0 0 1 56 0v46"
            fill="var(--art-lime-96)"
          />
          <path d="M292 141v72M264 169h56m-42-24 14 24 13-24" />
          <path
            d="M80 79h71m-78 0h-9m205-49h39m-83 2q5-6 12 0 4-15 18-9 5 2 6 8h13M66 65q1-9 11-7 3-24 27-18 12 2 12 16 15-7 19 10h9"
            strokeWidth="2.5"
          />
        </g>
      ) : chapter === "files" ? (
        <g stroke="var(--art-blue-69)" strokeWidth="3">
          <path d="m50 114 11-20m43-8 8-16m22-21 6-12m37 16 14-23m-96 121 9-16M315 43l9-19m43 99 7-12m-66 41 10-20M45 172l8-15m185-116 8-14m25 51 8-18" />
          <path d="M188 198h163m-140 9h70m46 20h42" />
        </g>
      ) : (
        <g stroke="var(--art-green-72b)" strokeWidth="2.3">
          <path
            d="M227 28h99q17 0 17 17v35q0 17-17 17h-54l-22 20V97h-23q-17 0-17-17V45q0-17 17-17Z"
            fill="var(--art-gray-100)"
          />
          <path d="M247 56h63m-63 14h37" />
        </g>
      )}
      <g stroke="var(--art-green-62)" fill="var(--art-green-72)" strokeWidth="2.2">
        <path d="M321 211c-6-43 16-76 31-69 12 7 3 30-7 40 32-37 60-25 36-2q-11 10-27 15c36-12 46 6 14 17Z" />
        <path
          d="M338 207q12-21 38-34m-43 32q-2-23 12-46M64 205c-37-14-33-35-15-23-10-26 8-33 15-9 9-9 19 5 11 28"
          fill="none"
        />
      </g>
      <ellipse cx="215" cy="223" rx="169" ry="8" fill="var(--art-teal-32-soft)" stroke="none" />
      <path
        d="M29 216h344m14 0h15M47 228h33m170 5h31"
        stroke="var(--art-teal-59)"
        strokeWidth="2"
      />
      <g strokeWidth="3.6">
        <path
          d="M140 195c-40 22-54 9-62-22-4-17-27-17-26 4 1 38 54 53 92 31"
          fill="var(--art-orange-76)"
        />
        <path d="m69 201 17-13m3 23 9-14" stroke="var(--art-orange-45)" strokeWidth="5" />
        <path
          d="M210 135c18 21 20 62-7 76-17 8-72 8-89-1-19-13-7-49 12-69Z"
          fill="var(--art-orange-77b)"
        />
        <path
          d="M139 208c-14-39 1-75 43-70 27 11 25 56 14 72"
          stroke="none"
          fill="var(--art-yellow-99b)"
        />
        <path
          d="M117 162q10-2 16 6m-21 8q11 1 16 7"
          stroke="var(--art-orange-48)"
          strokeWidth="4"
        />
        <path
          d="M99 92 99 48q0-10 8-6l38 19q20-5 42 0l30-19q8-5 9 5l3 48c31 88-153 91-130-3Z"
          fill="var(--art-yellow-98)"
        />
        <path
          d="M101 92V47q0-6 5-3l39 19 17-2c4 25-31 41-61 31Z"
          fill="var(--art-orange-77)"
          stroke="none"
        />
        <path
          d="M180 62q1 29 49 38l-5-53q0-6-5-3l-32 19Z"
          fill="var(--art-teal-44)"
          stroke="none"
        />
        <path d="m108 75 1-19 17 10m78 0 13-10 1 18" fill="var(--art-red-80)" stroke="none" />
        <path d="M127 70q0 5 5 11m8-16 3 8" stroke="var(--art-orange-52b)" />
        <path d="M141 103v6m61-8v6" strokeWidth="7" />
        <path d="m168 110 6 1-3 3Z" fill="var(--art-teal-34)" strokeWidth="3" />
        <path d="M171 115q-4 10-12 4m12-4q3 10 11 4" strokeWidth="2.4" />
        <path d="m115 112-28-5m29 13-27 5m131-14 24-6m-24 13 22 6" strokeWidth="2.2" />
        <path d="m129 121 8 1m67-4 7-1" stroke="var(--art-red-78)" strokeWidth="6" />
        <path d="m136 153 19 17 29-17-13 28-24 2Z" fill="var(--art-teal-57)" />
        <path
          d="M151 199q-2 12-14 13c-15 0-8-15 1-14m46-1q-10 0-10 15h26"
          fill="var(--art-yellow-98)"
        />
      </g>
      {chapter === "files" ? (
        <g>
          <path d="M284 50v138q1 21-15 21-13 0-12-12" strokeWidth="5" />
          <path
            d="M205 121q9-59 79-64 68 3 78 64-27-16-52 1-29-16-54 0-25-17-51-1Z"
            fill="var(--art-blue-67)"
          />
          <path d="M256 122q0-50 28-65 27 18 26 65-29-16-54 0" fill="var(--art-blue-82)" />
          <path d="M227 94q8-13 21-18" stroke="var(--art-white)" strokeWidth="5" />
        </g>
      ) : chapter === "run" ? (
        <g strokeWidth="3.4">
          <path d="M214 112h118q9 0 9 9v76H205v-76q0-9 9-9Z" fill="var(--art-blue-67)" />
          <path d="M218 125h110v61H218Z" fill="var(--art-yellow-98)" strokeWidth="2.4" />
          <path d="M190 197h166l9 14q1 5-6 5H187q-7 0-6-5Z" fill="var(--art-blue-82)" />
          <path d="m230 141 9 8-9 8m18 1h22m-40 15h62" strokeWidth="3" />
          <path d="M173 163q25-19 32-4c4 14-12 19-21 20" fill="var(--art-yellow-98)" />
          <path d="m195 163 3 5m-9-2 2 5" strokeWidth="1.7" />
        </g>
      ) : (
        <g strokeWidth="3.4">
          <path d="M223 146c-3-44 65-48 63 2m-76-3c-3-49 64-48 63 0" strokeWidth="5" />
          <path d="M252 140l25-36 23 16-18 23" fill="var(--art-orange-82)" />
          <path d="M199 141h114l-5 64-16 10H207l-20-12 1-46Z" fill="var(--art-orange-73)" />
          <path d="M188 141h106l-2 74H190Z" fill="var(--art-yellow-84)" />
          <path
            d="M194 149h94m-92 58h91"
            stroke="var(--art-orange-60)"
            strokeWidth="1.8"
            strokeDasharray="3 5"
          />
          <path d="M219 171h44l-1 15q-15 22-42 1Z" fill="var(--art-yellow-95)" strokeWidth="2.4" />
          <path
            d="M240 168q-22-13-5-14 3-15 11-5 13 1-6 19"
            fill="var(--art-green-63b)"
            strokeWidth="2.4"
          />
          <path d="M173 163q25-19 32-4c4 14-12 19-21 20" fill="var(--art-yellow-98)" />
          <path d="m195 163 3 5m-9-2 2 5" strokeWidth="1.7" />
        </g>
      )}
      <path
        d="m80 98 3 9 8 3-8 3-3 9-3-9-8-3 8-3Zm259-71 3 8 9 4-9 3-3 9-3-9-9-3 9-4Z"
        stroke="var(--art-orange-68)"
        fill="var(--art-yellow-87b)"
        strokeWidth="1.7"
      />
    </svg>
  );
}
