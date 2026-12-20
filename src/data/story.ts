import { squareToCoords, type PieceColor, type PieceState, type PieceType } from "./position";

/**
 * The portfolio is told as a game of chess. Every piece on the board is a chapter,
 * read in order from 1 to 10. White pieces are the story so far (who I am and where I have been),
 * black pieces are the craft (what I can do and what I have built).
 *
 * To change the story, edit the chapters below. `square` is where the piece stands, for example "e4".
 *
 * IMAGES: put your pictures in the `public/images` folder of the project and list them
 * in `images` like { src: "/images/about.jpg", alt: "...", caption: "..." }.
 * Until a file exists, a small "Add your image" placeholder is shown instead.
 */

export type ChapterImage = {
  /** Path inside the public folder, for example "/images/about.jpg" */
  src: string;
  alt: string;
  caption?: string;
};

export type Chapter = {
  id: string;
  type: PieceType;
  color: PieceColor;
  square: string;
  /** Which part of the story this chapter belongs to */
  act: string;
  /** Short name, used for the "next chapter" button */
  nav: string;
  title: string;
  /** A date, place or role line under the title */
  meta?: string;
  /** The chapter, told as a short story */
  story: string;
  groups?: { label: string; items: string[] }[];
  bullets?: string[];
  tags?: string[];
  hint?: string;
  links?: { label: string; href: string }[];
  images?: ChapterImage[];
};

export const CHAPTERS: Chapter[] = [
  {
    id: "ch1",
    type: "K",
    color: "white",
    square: "b1",
    act: "Prologue",
    nav: "The player",
    title: "Every game has a player",
    meta: "Lipa City, Batangas, Philippines",
    story:
      "I'm Kane Paul D. Acielo, an IT graduate from Lipa City, Batangas. I like pairing hands-on IT support and networking with data analysis and web development. The board in front of you is my story, one piece at a time. Follow the glowing trail.",
    groups: [
      {
        label: "What I do",
        items: ["IT support and networking", "Business analytics", "Web development and design"],
      },
    ],
    images: [{ src: "/images/about.jpg", alt: "Portrait of Kane Paul Acielo", caption: "Kane Paul D. Acielo" }],
  },
  {
    id: "ch2",
    type: "B",
    color: "white",
    square: "d2",
    act: "Act I: The opening",
    nav: "Education",
    title: "Learning the rules",
    meta: "2022 to 2026",
    story:
      "Every game begins by getting the pieces out. Mine began at Batangas State University, The National Engineering University, Lipa Campus, where four years of Information Technology, majoring in Business Analytics, taught me how business problems turn into working systems.",
    groups: [
      { label: "Degree", items: ["BS Information Technology"] },
      { label: "Major", items: ["Business Analytics"] },
      { label: "School", items: ["Batangas State University, Lipa Campus"] },
    ],
    images: [
      { src: "/images/school.jpg", alt: "Batangas State University, Lipa Campus", caption: "Batangas State University, Lipa Campus" },
    ],
  },
  {
    id: "ch3",
    type: "P",
    color: "white",
    square: "f2",
    act: "Act I: The opening",
    nav: "Beyond class",
    title: "Lessons outside the classroom",
    meta: "Certifications and seminars",
    story:
      "Not every lesson came with a grade. I passed the PhilNITS 2026 IP (IT Passport) exam and joined seminars on digital tools, including a DOST-CALABARZON session on Digital Business Tools for Cooperative Efficiency and a Databiz seminar.",
    groups: [
      { label: "Certification", items: ["PhilNITS 2026 IP (IT Passport) passer"] },
      {
        label: "Seminars",
        items: [
          "DOST-CALABARZON (PSTO Batangas) KOOPNEKTADO online seminar, Digital Business Tools for Cooperative Efficiency, October 6, 2025",
          "Databiz seminar",
        ],
      },
    ],
    images: [
      { src: "/images/certificate.jpg", alt: "PhilNITS IT Passport certificate", caption: "PhilNITS IT Passport" },
      { src: "/images/seminar.jpg", alt: "Seminar certificate or photo", caption: "KOOPNEKTADO seminar" },
    ],
  },
  {
    id: "ch4",
    type: "R",
    color: "white",
    square: "h3",
    act: "Act II: The middlegame",
    nav: "Internship",
    title: "Into the field",
    meta: "Hardware and Support Intern, Department of Agriculture RFO IV-A CALABARZON, February to May 2026",
    story:
      "Then the board got real. At the Department of Agriculture's regional office I looked after desktops and printers, set up LANs, configured routers and switches, and helped install CCTV.",
    groups: [
      {
        label: "What I did",
        items: [
          "Desktop and printer support",
          "LAN setup, router and switch configuration",
          "Assisted with CCTV installation",
        ],
      },
    ],
    images: [{ src: "/images/internship.jpg", alt: "Working during the internship", caption: "On the job at DA RFO IV-A" }],
  },
  {
    id: "ch5",
    type: "R",
    color: "black",
    square: "f4",
    act: "Act II: The middlegame",
    nav: "Skills",
    title: "The toolkit",
    story:
      "Out of all that came a toolkit. Some of it is cables and switches, some of it is spreadsheets and dashboards, and some of it is code.",
    groups: [
      {
        label: "Support and networking",
        items: [
          "Desktop and printer support",
          "LAN setup",
          "Router and switch configuration",
          "CCTV installation assistance",
        ],
      },
      { label: "Data", items: ["Excel", "Power BI", "SQL basics"] },
      { label: "Web", items: ["HTML", "CSS", "JavaScript", "React.js"] },
      { label: "Design", items: ["Figma", "Canva"] },
    ],
  },
  {
    id: "ch6",
    type: "N",
    color: "black",
    square: "d5",
    act: "Act II: The middlegame",
    nav: "Design and web",
    title: "Thinking sideways",
    story:
      "Knights don't move in straight lines, and neither does this chapter. Here, the work moves from raw data to meaningful insights: organizing and analyzing datasets with Microsoft Excel, building interactive dashboards with Power BI, and exploring patterns through data visualization and machine learning.",
    groups: [
      { label: "Data-Analytics", items: ["Microsoft Excel", "Power BI", "Data Analysis"] },
      {
        label: "Analytics techniques",
        items: ["Data Cleaning", "Data Visualization", "Exploratory Data Analysis", "Machine Learning"],
      },
    ],
    images: [
      {
        src: "/images/design.jpg",
        alt: "Data analytics dashboard showing charts and visualizations",
        caption: "Turning data into meaningful insights",
      },
    ],
  },
  {
    id: "ch7",
    type: "Q",
    color: "black",
    square: "b5",
    act: "Act III: The endgame",
    nav: "Projects",
    title: "The most powerful piece",
    meta: "Two builds",
    story:
      "In the endgame the queen does the heavy lifting. Mine is a pair of projects that put the toolkit to work: a machine learning model and a web app.",
    groups: [
      {
        label: "Built",
        items: [
          "Fake news detection model (Python, scikit-learn)",
          "Lost and Found System (web app)",
        ],
      },
    ],
    tags: ["Python", "scikit-learn", "React.js", "JavaScript"],
    hint: "Follow the trail to meet each pawn.",
  },
  {
    id: "ch8",
    type: "P",
    color: "black",
    square: "c7",
    act: "Act III: The endgame",
    nav: "Fake news detection",
    title: "Fake news detection",
    meta: "Machine learning project",
    story:
      "Pawns are small, but every pawn dreams of promotion. The first one steps forward with a model that classifies news articles as real or fake, built with Python and scikit-learn.",
    groups: [{ label: "Built with", items: ["Python", "scikit-learn"] }],
    // TODO: add the dataset, the accuracy you reached and a link to the repo
    images: [{ src: "/images/fake-news.png", alt: "Fake news detection results", caption: "Model results" }],
  },
  {
    id: "ch9",
    type: "P",
    color: "black",
    square: "e7",
    act: "Act III: The endgame",
    nav: "Lost and Found",
    title: "Lost and Found System",
    meta: "Web app",
    story: "The second pawn solves an everyday problem: a web app for reporting and recovering lost items.",
    // TODO: add the tech stack, the features and a link to the repo
    images: [{ src: "/images/lost-and-found.png", alt: "Lost and Found System screenshot", caption: "Lost and Found System" }],
  },
  {
    id: "ch10",
    type: "N",
    color: "white",
    square: "h8",
    act: "Act III: The endgame",
    nav: "Your move",
    title: "Your move",
    story:
      "Every game ends with a move, and this one is yours. I'm open to IT support, networking and business analytics roles. Let's talk.",
    links: [
      { label: "Email", href: "mailto:acielokanepaul24@gmail.com" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/kane-paul-acielo-5a991b3a5/" },
      { label: "Facebook", href: "https://www.facebook.com/kanepaul.acielo.02" },
    ],
  },
];

/** The pieces on the board, built from the chapters. */
export const PIECES: PieceState[] = CHAPTERS.map((c, i) => ({
  id: c.id,
  type: c.type,
  color: c.color,
  ...squareToCoords(c.square),
  order: i,
  chapter: i + 1,
  label: c.nav,
}));

export const GLYPHS: Record<PieceColor, Record<PieceType, string>> = {
  white: { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙" },
  black: { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "\u265F\uFE0E" },
};

export const PIECE_NAMES: Record<PieceType, string> = {
  K: "king",
  Q: "queen",
  R: "rook",
  B: "bishop",
  N: "knight",
  P: "pawn",
};