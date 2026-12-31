/* 2027 chronological one-year Bible reading plan — 300 readings, 25 per month.
 * Source: “A Guided Tour Through God’s Word”, Immanuel Baptist Church (Dr. Kyler
 * Smith). References only (a public reading schedule); do not hand-edit. */
export interface YearReading { n: number; refs: string[] }
export interface YearMonth { name: string; readings: YearReading[] }

export const PLAN_TITLE = 'A Guided Tour Through God’s Word'
export const TOTAL_READINGS = 300
export const PLAN_NOTE =
  'A one-year chronological journey through the whole Bible — 300 readings, about 25 a month with catch-up days built in. Plan by Immanuel Baptist Church (Dr. Kyler Smith). Tap any passage to read it in the ESV.'

export const MONTHS: YearMonth[] = [
  {
    "name": "January",
    "readings": [
      {
        "n": 1,
        "refs": [
          "Gen 1–4"
        ]
      },
      {
        "n": 2,
        "refs": [
          "Gen 5–9"
        ]
      },
      {
        "n": 3,
        "refs": [
          "Gen 10–11",
          "Job 1–3"
        ]
      },
      {
        "n": 4,
        "refs": [
          "Job 4–9"
        ]
      },
      {
        "n": 5,
        "refs": [
          "Job 10–15"
        ]
      },
      {
        "n": 6,
        "refs": [
          "Job 16–21"
        ]
      },
      {
        "n": 7,
        "refs": [
          "Job 22–29"
        ]
      },
      {
        "n": 8,
        "refs": [
          "Job 30–34"
        ]
      },
      {
        "n": 9,
        "refs": [
          "Job 35–40"
        ]
      },
      {
        "n": 10,
        "refs": [
          "Job 41–42",
          "Gen 12–14"
        ]
      },
      {
        "n": 11,
        "refs": [
          "Gen 15–18"
        ]
      },
      {
        "n": 12,
        "refs": [
          "Gen 19–21"
        ]
      },
      {
        "n": 13,
        "refs": [
          "Gen 22–24"
        ]
      },
      {
        "n": 14,
        "refs": [
          "Gen 25–27"
        ]
      },
      {
        "n": 15,
        "refs": [
          "Gen 28–30"
        ]
      },
      {
        "n": 16,
        "refs": [
          "Gen 31–33"
        ]
      },
      {
        "n": 17,
        "refs": [
          "Gen 34–36"
        ]
      },
      {
        "n": 18,
        "refs": [
          "Gen 37–39"
        ]
      },
      {
        "n": 19,
        "refs": [
          "Gen 40–42"
        ]
      },
      {
        "n": 20,
        "refs": [
          "Gen 43–45"
        ]
      },
      {
        "n": 21,
        "refs": [
          "Gen 46–49"
        ]
      },
      {
        "n": 22,
        "refs": [
          "Gen 50",
          "Exod 1–3"
        ]
      },
      {
        "n": 23,
        "refs": [
          "Exod 4–7"
        ]
      },
      {
        "n": 24,
        "refs": [
          "Exod 8–10"
        ]
      },
      {
        "n": 25,
        "refs": [
          "Exod 11–13"
        ]
      }
    ]
  },
  {
    "name": "February",
    "readings": [
      {
        "n": 26,
        "refs": [
          "Exod 14–16"
        ]
      },
      {
        "n": 27,
        "refs": [
          "Exod 17–20"
        ]
      },
      {
        "n": 28,
        "refs": [
          "Exod 21–23"
        ]
      },
      {
        "n": 29,
        "refs": [
          "Exod 24–27"
        ]
      },
      {
        "n": 30,
        "refs": [
          "Exod 28–29"
        ]
      },
      {
        "n": 31,
        "refs": [
          "Exod 30–32"
        ]
      },
      {
        "n": 32,
        "refs": [
          "Exod 33–35"
        ]
      },
      {
        "n": 33,
        "refs": [
          "Exod 36–38"
        ]
      },
      {
        "n": 34,
        "refs": [
          "Exod 39–40",
          "Lev 1–2"
        ]
      },
      {
        "n": 35,
        "refs": [
          "Lev 3–5"
        ]
      },
      {
        "n": 36,
        "refs": [
          "Lev 6–8"
        ]
      },
      {
        "n": 37,
        "refs": [
          "Lev 9–11"
        ]
      },
      {
        "n": 38,
        "refs": [
          "Lev 12–13"
        ]
      },
      {
        "n": 39,
        "refs": [
          "Lev 14–15"
        ]
      },
      {
        "n": 40,
        "refs": [
          "Lev 16–18"
        ]
      },
      {
        "n": 41,
        "refs": [
          "Lev 19–21"
        ]
      },
      {
        "n": 42,
        "refs": [
          "Lev 22–24"
        ]
      },
      {
        "n": 43,
        "refs": [
          "Lev 25–26"
        ]
      },
      {
        "n": 44,
        "refs": [
          "Lev 27",
          "Num 1"
        ]
      },
      {
        "n": 45,
        "refs": [
          "Num 2–3"
        ]
      },
      {
        "n": 46,
        "refs": [
          "Num 4–6"
        ]
      },
      {
        "n": 47,
        "refs": [
          "Num 7–8"
        ]
      },
      {
        "n": 48,
        "refs": [
          "Num 9–11"
        ]
      },
      {
        "n": 49,
        "refs": [
          "Num 12–14"
        ]
      },
      {
        "n": 50,
        "refs": [
          "Num 15–17"
        ]
      }
    ]
  },
  {
    "name": "March",
    "readings": [
      {
        "n": 51,
        "refs": [
          "Num 18–20"
        ]
      },
      {
        "n": 52,
        "refs": [
          "Num 21–23"
        ]
      },
      {
        "n": 53,
        "refs": [
          "Num 24–26"
        ]
      },
      {
        "n": 54,
        "refs": [
          "Num 27–30"
        ]
      },
      {
        "n": 55,
        "refs": [
          "Num 31–33"
        ]
      },
      {
        "n": 56,
        "refs": [
          "Num 34–36",
          "Ps 90–91"
        ]
      },
      {
        "n": 57,
        "refs": [
          "Ps 92",
          "Deut 1–2"
        ]
      },
      {
        "n": 58,
        "refs": [
          "Deut 3–4"
        ]
      },
      {
        "n": 59,
        "refs": [
          "Deut 5–8"
        ]
      },
      {
        "n": 60,
        "refs": [
          "Deut 9–11"
        ]
      },
      {
        "n": 61,
        "refs": [
          "Deut 12–14"
        ]
      },
      {
        "n": 62,
        "refs": [
          "Deut 15–18"
        ]
      },
      {
        "n": 63,
        "refs": [
          "Deut 19–22"
        ]
      },
      {
        "n": 64,
        "refs": [
          "Deut 23–26"
        ]
      },
      {
        "n": 65,
        "refs": [
          "Deut 27–28"
        ]
      },
      {
        "n": 66,
        "refs": [
          "Deut 29–31"
        ]
      },
      {
        "n": 67,
        "refs": [
          "Deut 32–34",
          "Josh 1"
        ]
      },
      {
        "n": 68,
        "refs": [
          "Josh 2–5"
        ]
      },
      {
        "n": 69,
        "refs": [
          "Josh 6–8"
        ]
      },
      {
        "n": 70,
        "refs": [
          "Josh 9–11"
        ]
      },
      {
        "n": 71,
        "refs": [
          "Josh 12–15"
        ]
      },
      {
        "n": 72,
        "refs": [
          "Josh 16–19"
        ]
      },
      {
        "n": 73,
        "refs": [
          "Josh 20–22"
        ]
      },
      {
        "n": 74,
        "refs": [
          "Josh 23–24",
          "Judg 1"
        ]
      },
      {
        "n": 75,
        "refs": [
          "Judg 2–4"
        ]
      }
    ]
  },
  {
    "name": "April",
    "readings": [
      {
        "n": 76,
        "refs": [
          "Judg 5–7"
        ]
      },
      {
        "n": 77,
        "refs": [
          "Judg 8–9"
        ]
      },
      {
        "n": 78,
        "refs": [
          "Judg 10–13"
        ]
      },
      {
        "n": 79,
        "refs": [
          "Judg 14–16"
        ]
      },
      {
        "n": 80,
        "refs": [
          "Judg 17–19"
        ]
      },
      {
        "n": 81,
        "refs": [
          "Judg 20–21",
          "Ruth 1"
        ]
      },
      {
        "n": 82,
        "refs": [
          "Ruth 2–4",
          "1 Sam 1"
        ]
      },
      {
        "n": 83,
        "refs": [
          "1 Sam 2–5"
        ]
      },
      {
        "n": 84,
        "refs": [
          "1 Sam 6–9"
        ]
      },
      {
        "n": 85,
        "refs": [
          "1 Sam 10–13"
        ]
      },
      {
        "n": 86,
        "refs": [
          "1 Sam 14–15"
        ]
      },
      {
        "n": 87,
        "refs": [
          "1 Sam 16–18"
        ]
      },
      {
        "n": 88,
        "refs": [
          "1 Sam 19",
          "Ps 59",
          "1 Sam 20–21"
        ]
      },
      {
        "n": 89,
        "refs": [
          "Ps 34, 56",
          "1 Sam 22",
          "Ps 52, 57, 142",
          "1 Sam 23"
        ]
      },
      {
        "n": 90,
        "refs": [
          "Ps 54",
          "1 Sam 24",
          "Ps 63",
          "1 Sam 25"
        ]
      },
      {
        "n": 91,
        "refs": [
          "1 Sam 26–29"
        ]
      },
      {
        "n": 92,
        "refs": [
          "1 Sam 30–31",
          "2 Sam 1–2"
        ]
      },
      {
        "n": 93,
        "refs": [
          "2 Sam 3–4",
          "1 Chr 1"
        ]
      },
      {
        "n": 94,
        "refs": [
          "1 Chr 2–5"
        ]
      },
      {
        "n": 95,
        "refs": [
          "1 Chr 6–8"
        ]
      },
      {
        "n": 96,
        "refs": [
          "1 Chr 9–11"
        ]
      },
      {
        "n": 97,
        "refs": [
          "1 Chr 12",
          "2 Sam 5–6",
          "1 Chr 13"
        ]
      },
      {
        "n": 98,
        "refs": [
          "1 Chr 14–16",
          "Ps 15, 24, 68"
        ]
      },
      {
        "n": 99,
        "refs": [
          "Ps 93, 95–101, 105–106"
        ]
      },
      {
        "n": 100,
        "refs": [
          "2 Sam 7",
          "1 Chr 17",
          "Ps 2, 89"
        ]
      }
    ]
  },
  {
    "name": "May",
    "readings": [
      {
        "n": 101,
        "refs": [
          "Ps 110",
          "2 Sam 8–10",
          "1 Chr 18–19"
        ]
      },
      {
        "n": 102,
        "refs": [
          "Ps 20–21, 60, 108",
          "2 Sam 11–12"
        ]
      },
      {
        "n": 103,
        "refs": [
          "1 Chr 20",
          "Ps 32, 38, 51",
          "2 Sam 13"
        ]
      },
      {
        "n": 104,
        "refs": [
          "2 Sam 14–15"
        ]
      },
      {
        "n": 105,
        "refs": [
          "2 Sam 16–18"
        ]
      },
      {
        "n": 106,
        "refs": [
          "2 Sam 19–20",
          "Ps 3"
        ]
      },
      {
        "n": 107,
        "refs": [
          "Ps 4, 41, 55, 61–62, 64, 143",
          "2 Sam 21"
        ]
      },
      {
        "n": 108,
        "refs": [
          "Ps 18",
          "2 Sam 22–23"
        ]
      },
      {
        "n": 109,
        "refs": [
          "2 Sam 24",
          "1 Chr 21",
          "Ps 30",
          "1 Chr 22"
        ]
      },
      {
        "n": 110,
        "refs": [
          "1 Chr 23–26"
        ]
      },
      {
        "n": 111,
        "refs": [
          "1 Chr 27–29"
        ]
      },
      {
        "n": 112,
        "refs": [
          "Ps 5–14, 16–17"
        ]
      },
      {
        "n": 113,
        "refs": [
          "Ps 19, 22–23, 25–29, 31"
        ]
      },
      {
        "n": 114,
        "refs": [
          "Ps 33, 35–37, 39–40"
        ]
      },
      {
        "n": 115,
        "refs": [
          "Ps 53, 58, 65–67, 69–71, 86"
        ]
      },
      {
        "n": 116,
        "refs": [
          "Ps 94, 103–104, 109, 138–139"
        ]
      },
      {
        "n": 117,
        "refs": [
          "Ps 140–141, 144–145, 42–44, 49–50"
        ]
      },
      {
        "n": 118,
        "refs": [
          "Ps 73, 75, 77–78, 80–81"
        ]
      },
      {
        "n": 119,
        "refs": [
          "Ps 82–85, 88",
          "1 Kgs 1"
        ]
      },
      {
        "n": 120,
        "refs": [
          "1 Kgs 2–3"
        ]
      },
      {
        "n": 121,
        "refs": [
          "1 Kgs 4",
          "2 Chr 1",
          "Ps 72",
          "Prov 1–2"
        ]
      },
      {
        "n": 122,
        "refs": [
          "Prov 3–7"
        ]
      },
      {
        "n": 123,
        "refs": [
          "Prov 8–12"
        ]
      },
      {
        "n": 124,
        "refs": [
          "Prov 13–17"
        ]
      },
      {
        "n": 125,
        "refs": [
          "Prov 18–22"
        ]
      }
    ]
  },
  {
    "name": "June",
    "readings": [
      {
        "n": 126,
        "refs": [
          "Prov 23–24",
          "1 Kgs 5–6"
        ]
      },
      {
        "n": 127,
        "refs": [
          "1 Kgs 7",
          "2 Chr 2–3"
        ]
      },
      {
        "n": 128,
        "refs": [
          "2 Chr 4",
          "1 Kgs 8"
        ]
      },
      {
        "n": 129,
        "refs": [
          "2 Chr 5–7"
        ]
      },
      {
        "n": 130,
        "refs": [
          "1 Kgs 9",
          "2 Chr 8",
          "Ps 45",
          "Song 1–3"
        ]
      },
      {
        "n": 131,
        "refs": [
          "Song 4–8",
          "1 Kgs 10"
        ]
      },
      {
        "n": 132,
        "refs": [
          "2 Chr 9",
          "Eccl 1–4"
        ]
      },
      {
        "n": 133,
        "refs": [
          "Eccl 5–10"
        ]
      },
      {
        "n": 134,
        "refs": [
          "Eccl 11–12",
          "1 Kgs 11–12"
        ]
      },
      {
        "n": 135,
        "refs": [
          "1 Kgs 13–14",
          "2 Chr 10"
        ]
      },
      {
        "n": 136,
        "refs": [
          "2 Chr 11–12",
          "1 Kgs 15",
          "2 Chr 13"
        ]
      },
      {
        "n": 137,
        "refs": [
          "2 Chr 14–16",
          "1 Kgs 16"
        ]
      },
      {
        "n": 138,
        "refs": [
          "1 Kgs 17–19"
        ]
      },
      {
        "n": 139,
        "refs": [
          "1 Kgs 20–21"
        ]
      },
      {
        "n": 140,
        "refs": [
          "1 Kgs 22",
          "2 Chr 17"
        ]
      },
      {
        "n": 141,
        "refs": [
          "2 Chr 18–20"
        ]
      },
      {
        "n": 142,
        "refs": [
          "2 Kgs 1–3"
        ]
      },
      {
        "n": 143,
        "refs": [
          "2 Kgs 4–5"
        ]
      },
      {
        "n": 144,
        "refs": [
          "2 Kgs 6–8"
        ]
      },
      {
        "n": 145,
        "refs": [
          "2 Chr 21–22",
          "2 Kgs 9"
        ]
      },
      {
        "n": 146,
        "refs": [
          "2 Kgs 10–11",
          "2 Chr 23"
        ]
      },
      {
        "n": 147,
        "refs": [
          "2 Kgs 12–13",
          "2 Chr 24"
        ]
      },
      {
        "n": 148,
        "refs": [
          "Joel 1–3"
        ]
      },
      {
        "n": 149,
        "refs": [
          "2 Kgs 14",
          "2 Chr 25",
          "Jonah 1"
        ]
      },
      {
        "n": 150,
        "refs": [
          "Jonah 2–4",
          "Amos 1–4"
        ]
      }
    ]
  },
  {
    "name": "July",
    "readings": [
      {
        "n": 151,
        "refs": [
          "Amos 5–9"
        ]
      },
      {
        "n": 152,
        "refs": [
          "Hos 1–7"
        ]
      },
      {
        "n": 153,
        "refs": [
          "Hos 8–14"
        ]
      },
      {
        "n": 154,
        "refs": [
          "2 Chr 26",
          "Isa 1–3"
        ]
      },
      {
        "n": 155,
        "refs": [
          "Isa 4–6",
          "2 Kgs 15",
          "2 Chr 27"
        ]
      },
      {
        "n": 156,
        "refs": [
          "Mic 1–6"
        ]
      },
      {
        "n": 157,
        "refs": [
          "Mic 7",
          "2 Kgs 16",
          "2 Chr 28",
          "Isa 7"
        ]
      },
      {
        "n": 158,
        "refs": [
          "Isa 8–11"
        ]
      },
      {
        "n": 159,
        "refs": [
          "Isa 12",
          "2 Kgs 17–18"
        ]
      },
      {
        "n": 160,
        "refs": [
          "2 Chr 29–31"
        ]
      },
      {
        "n": 161,
        "refs": [
          "Isa 13–17"
        ]
      },
      {
        "n": 162,
        "refs": [
          "Isa 18–23"
        ]
      },
      {
        "n": 163,
        "refs": [
          "Isa 24–28"
        ]
      },
      {
        "n": 164,
        "refs": [
          "Isa 29–32"
        ]
      },
      {
        "n": 165,
        "refs": [
          "Isa 33–35",
          "2 Kgs 19"
        ]
      },
      {
        "n": 166,
        "refs": [
          "2 Kgs 20",
          "2 Chr 32",
          "Isa 36"
        ]
      },
      {
        "n": 167,
        "refs": [
          "Isa 37–39",
          "Ps 46–48"
        ]
      },
      {
        "n": 168,
        "refs": [
          "Ps 76, 87",
          "Prov 25–29"
        ]
      },
      {
        "n": 169,
        "refs": [
          "Prov 30–31",
          "Isa 40–41"
        ]
      },
      {
        "n": 170,
        "refs": [
          "Isa 42–45"
        ]
      },
      {
        "n": 171,
        "refs": [
          "Isa 46–50"
        ]
      },
      {
        "n": 172,
        "refs": [
          "Isa 51–56"
        ]
      },
      {
        "n": 173,
        "refs": [
          "Isa 57–61"
        ]
      },
      {
        "n": 174,
        "refs": [
          "Isa 62–66"
        ]
      },
      {
        "n": 175,
        "refs": [
          "2 Kgs 21",
          "2 Chr 33",
          "Nah 1–2"
        ]
      }
    ]
  },
  {
    "name": "August",
    "readings": [
      {
        "n": 176,
        "refs": [
          "Nah 3",
          "2 Kgs 22–23"
        ]
      },
      {
        "n": 177,
        "refs": [
          "2 Chr 34–35",
          "Ps 1"
        ]
      },
      {
        "n": 178,
        "refs": [
          "Ps 119"
        ]
      },
      {
        "n": 179,
        "refs": [
          "Zeph 1–3",
          "Jer 1"
        ]
      },
      {
        "n": 180,
        "refs": [
          "Jer 2–4"
        ]
      },
      {
        "n": 181,
        "refs": [
          "Jer 5–6",
          "Hab 1–2"
        ]
      },
      {
        "n": 182,
        "refs": [
          "Hab 3",
          "Jer 7–8"
        ]
      },
      {
        "n": 183,
        "refs": [
          "Jer 9–11"
        ]
      },
      {
        "n": 184,
        "refs": [
          "Jer 12–15"
        ]
      },
      {
        "n": 185,
        "refs": [
          "Jer 16–19"
        ]
      },
      {
        "n": 186,
        "refs": [
          "Jer 20, 22–23"
        ]
      },
      {
        "n": 187,
        "refs": [
          "Jer 25–26, 35"
        ]
      },
      {
        "n": 188,
        "refs": [
          "Jer 36, 45–47"
        ]
      },
      {
        "n": 189,
        "refs": [
          "Jer 48–49",
          "Dan 1"
        ]
      },
      {
        "n": 190,
        "refs": [
          "Dan 2–3"
        ]
      },
      {
        "n": 191,
        "refs": [
          "Dan 4",
          "2 Kgs 24",
          "Jer 24, 27"
        ]
      },
      {
        "n": 192,
        "refs": [
          "Jer 28–30"
        ]
      },
      {
        "n": 193,
        "refs": [
          "Jer 31–32"
        ]
      },
      {
        "n": 194,
        "refs": [
          "Jer 33",
          "Ezek 1–3"
        ]
      },
      {
        "n": 195,
        "refs": [
          "Ezek 4–7"
        ]
      },
      {
        "n": 196,
        "refs": [
          "Ezek 8–11"
        ]
      },
      {
        "n": 197,
        "refs": [
          "Ezek 12–15"
        ]
      },
      {
        "n": 198,
        "refs": [
          "Ezek 16–17"
        ]
      },
      {
        "n": 199,
        "refs": [
          "Ezek 18–20"
        ]
      },
      {
        "n": 200,
        "refs": [
          "Ezek 21–23"
        ]
      }
    ]
  },
  {
    "name": "September",
    "readings": [
      {
        "n": 201,
        "refs": [
          "Ezek 24",
          "Jer 21, 34, 37"
        ]
      },
      {
        "n": 202,
        "refs": [
          "Jer 38–39",
          "2 Kgs 25"
        ]
      },
      {
        "n": 203,
        "refs": [
          "Lam 1–3"
        ]
      },
      {
        "n": 204,
        "refs": [
          "Lam 4–5",
          "Obad",
          "Ps 74, 79, 102"
        ]
      },
      {
        "n": 205,
        "refs": [
          "Ps 137",
          "Jer 40–43"
        ]
      },
      {
        "n": 206,
        "refs": [
          "Jer 44, 52",
          "Ezek 25"
        ]
      },
      {
        "n": 207,
        "refs": [
          "Ezek 26–29"
        ]
      },
      {
        "n": 208,
        "refs": [
          "Ezek 30–32"
        ]
      },
      {
        "n": 209,
        "refs": [
          "Ezek 33–35"
        ]
      },
      {
        "n": 210,
        "refs": [
          "Ezek 36–38"
        ]
      },
      {
        "n": 211,
        "refs": [
          "Ezek 39–40"
        ]
      },
      {
        "n": 212,
        "refs": [
          "Ezek 41–43"
        ]
      },
      {
        "n": 213,
        "refs": [
          "Ezek 44–46"
        ]
      },
      {
        "n": 214,
        "refs": [
          "Ezek 47–48",
          "Dan 7"
        ]
      },
      {
        "n": 215,
        "refs": [
          "Dan 8",
          "Jer 50"
        ]
      },
      {
        "n": 216,
        "refs": [
          "Jer 51",
          "Dan 5"
        ]
      },
      {
        "n": 217,
        "refs": [
          "Dan 6, 9",
          "2 Chr 36"
        ]
      },
      {
        "n": 218,
        "refs": [
          "Ezra 1–3",
          "Dan 10"
        ]
      },
      {
        "n": 219,
        "refs": [
          "Dan 11–12",
          "Ps 107"
        ]
      },
      {
        "n": 220,
        "refs": [
          "Ps 111–118, 120–126"
        ]
      },
      {
        "n": 221,
        "refs": [
          "Ps 127–136, 146–150"
        ]
      },
      {
        "n": 222,
        "refs": [
          "Hag 1–2",
          "Zech 1–4"
        ]
      },
      {
        "n": 223,
        "refs": [
          "Zech 5–10"
        ]
      },
      {
        "n": 224,
        "refs": [
          "Zech 11–14",
          "Ezra 4"
        ]
      },
      {
        "n": 225,
        "refs": [
          "Ezra 5–6",
          "Esth 1–2"
        ]
      }
    ]
  },
  {
    "name": "October",
    "readings": [
      {
        "n": 226,
        "refs": [
          "Esth 3–7"
        ]
      },
      {
        "n": 227,
        "refs": [
          "Esth 8–10",
          "Ezra 7"
        ]
      },
      {
        "n": 228,
        "refs": [
          "Ezra 8–10",
          "Neh 1"
        ]
      },
      {
        "n": 229,
        "refs": [
          "Neh 2–5"
        ]
      },
      {
        "n": 230,
        "refs": [
          "Neh 6–8"
        ]
      },
      {
        "n": 231,
        "refs": [
          "Neh 9–11"
        ]
      },
      {
        "n": 232,
        "refs": [
          "Neh 12–13",
          "Mal 1"
        ]
      },
      {
        "n": 233,
        "refs": [
          "Mal 2–4",
          "Luke 1"
        ]
      },
      {
        "n": 234,
        "refs": [
          "Matt 1",
          "Luke 2",
          "Matt 2–3"
        ]
      },
      {
        "n": 235,
        "refs": [
          "Mark 1",
          "Luke 3",
          "Matt 4"
        ]
      },
      {
        "n": 236,
        "refs": [
          "Luke 4",
          "John 1–2"
        ]
      },
      {
        "n": 237,
        "refs": [
          "John 3–5"
        ]
      },
      {
        "n": 238,
        "refs": [
          "Mark 3",
          "Luke 6",
          "Matt 5"
        ]
      },
      {
        "n": 239,
        "refs": [
          "Matt 6–8"
        ]
      },
      {
        "n": 240,
        "refs": [
          "Mark 2",
          "Luke 5, 7"
        ]
      },
      {
        "n": 241,
        "refs": [
          "Matt 11–12",
          "Mark 4"
        ]
      },
      {
        "n": 242,
        "refs": [
          "Matt 13",
          "Luke 8"
        ]
      },
      {
        "n": 243,
        "refs": [
          "Mark 5",
          "Matt 9–10"
        ]
      },
      {
        "n": 244,
        "refs": [
          "Mark 6",
          "Matt 14"
        ]
      },
      {
        "n": 245,
        "refs": [
          "Luke 9",
          "John 6"
        ]
      },
      {
        "n": 246,
        "refs": [
          "Mark 7",
          "Matt 15",
          "Mark 8",
          "Matt 16"
        ]
      },
      {
        "n": 247,
        "refs": [
          "Mark 9",
          "Matt 17–18"
        ]
      },
      {
        "n": 248,
        "refs": [
          "John 7–8"
        ]
      },
      {
        "n": 249,
        "refs": [
          "John 9–10",
          "Luke 10"
        ]
      },
      {
        "n": 250,
        "refs": [
          "Luke 11–12"
        ]
      }
    ]
  },
  {
    "name": "November",
    "readings": [
      {
        "n": 251,
        "refs": [
          "Luke 13–15"
        ]
      },
      {
        "n": 252,
        "refs": [
          "Luke 16–17",
          "John 11"
        ]
      },
      {
        "n": 253,
        "refs": [
          "Matt 19",
          "Mark 10",
          "Matt 20"
        ]
      },
      {
        "n": 254,
        "refs": [
          "Luke 18–19",
          "John 12"
        ]
      },
      {
        "n": 255,
        "refs": [
          "Matt 21",
          "Mark 11",
          "Luke 20"
        ]
      },
      {
        "n": 256,
        "refs": [
          "Matt 22",
          "Mark 12",
          "Matt 23"
        ]
      },
      {
        "n": 257,
        "refs": [
          "Mark 13",
          "Matt 24",
          "Luke 21"
        ]
      },
      {
        "n": 258,
        "refs": [
          "Matt 25–26"
        ]
      },
      {
        "n": 259,
        "refs": [
          "Mark 14",
          "Luke 22"
        ]
      },
      {
        "n": 260,
        "refs": [
          "John 13–16"
        ]
      },
      {
        "n": 261,
        "refs": [
          "John 17–18",
          "Matt 27"
        ]
      },
      {
        "n": 262,
        "refs": [
          "Mark 15",
          "Luke 23",
          "John 19"
        ]
      },
      {
        "n": 263,
        "refs": [
          "Matt 28",
          "Mark 16",
          "Luke 24",
          "John 20"
        ]
      },
      {
        "n": 264,
        "refs": [
          "John 21",
          "Acts 1–2"
        ]
      },
      {
        "n": 265,
        "refs": [
          "Acts 3–5"
        ]
      },
      {
        "n": 266,
        "refs": [
          "Acts 6–8"
        ]
      },
      {
        "n": 267,
        "refs": [
          "Acts 9–11"
        ]
      },
      {
        "n": 268,
        "refs": [
          "Acts 12",
          "Jas 1–4"
        ]
      },
      {
        "n": 269,
        "refs": [
          "Jas 5",
          "Acts 13–14",
          "Gal 1"
        ]
      },
      {
        "n": 270,
        "refs": [
          "Gal 2–6"
        ]
      },
      {
        "n": 271,
        "refs": [
          "Acts 15–17"
        ]
      },
      {
        "n": 272,
        "refs": [
          "1 Thess 1–5",
          "2 Thess 1–3"
        ]
      },
      {
        "n": 273,
        "refs": [
          "Acts 18–19",
          "1 Cor 1–2"
        ]
      },
      {
        "n": 274,
        "refs": [
          "1 Cor 3–7"
        ]
      },
      {
        "n": 275,
        "refs": [
          "1 Cor 8–11"
        ]
      }
    ]
  },
  {
    "name": "December",
    "readings": [
      {
        "n": 276,
        "refs": [
          "1 Cor 12–15"
        ]
      },
      {
        "n": 277,
        "refs": [
          "1 Cor 16",
          "Acts 20",
          "2 Cor 1–3"
        ]
      },
      {
        "n": 278,
        "refs": [
          "2 Cor 4–9"
        ]
      },
      {
        "n": 279,
        "refs": [
          "2 Cor 10–13",
          "Rom 1"
        ]
      },
      {
        "n": 280,
        "refs": [
          "Rom 2–6"
        ]
      },
      {
        "n": 281,
        "refs": [
          "Rom 7–10"
        ]
      },
      {
        "n": 282,
        "refs": [
          "Rom 11–15"
        ]
      },
      {
        "n": 283,
        "refs": [
          "Rom 16",
          "Acts 21–22"
        ]
      },
      {
        "n": 284,
        "refs": [
          "Acts 23–25"
        ]
      },
      {
        "n": 285,
        "refs": [
          "Acts 26–28"
        ]
      },
      {
        "n": 286,
        "refs": [
          "Col 1–4",
          "Phlm"
        ]
      },
      {
        "n": 287,
        "refs": [
          "Eph 1–5"
        ]
      },
      {
        "n": 288,
        "refs": [
          "Eph 6",
          "Phil 1–4"
        ]
      },
      {
        "n": 289,
        "refs": [
          "1 Tim 1–6",
          "Titus 1–2"
        ]
      },
      {
        "n": 290,
        "refs": [
          "Titus 3",
          "1 Pet 1–5"
        ]
      },
      {
        "n": 291,
        "refs": [
          "2 Tim 1–4",
          "2 Pet 1–2"
        ]
      },
      {
        "n": 292,
        "refs": [
          "2 Pet 3",
          "Jude",
          "Heb 1–4"
        ]
      },
      {
        "n": 293,
        "refs": [
          "Heb 5–9"
        ]
      },
      {
        "n": 294,
        "refs": [
          "Heb 10–12"
        ]
      },
      {
        "n": 295,
        "refs": [
          "Heb 13",
          "1 John 1–4"
        ]
      },
      {
        "n": 296,
        "refs": [
          "1 John 5",
          "2 John",
          "3 John",
          "Rev 1–2"
        ]
      },
      {
        "n": 297,
        "refs": [
          "Rev 3–8"
        ]
      },
      {
        "n": 298,
        "refs": [
          "Rev 9–13"
        ]
      },
      {
        "n": 299,
        "refs": [
          "Rev 14–18"
        ]
      },
      {
        "n": 300,
        "refs": [
          "Rev 19–22"
        ]
      }
    ]
  }
]
