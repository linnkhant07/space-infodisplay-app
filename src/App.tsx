import { useState, useEffect } from "react";
import Footer from "./components/Footer";
import Main from "./components/Main";
import SideBar from "./components/SideBar";

/*
  NASA retired https://api.nasa.gov/planetary/apod in 2026 (it now answers 503).
  APOD moved to science.nasa.gov, which needs no API key and returns a list of
  recent entries, newest first. "/api/apod" is proxied there by Netlify
  (public/_redirects) and by Vite in dev (vite.config.ts).
*/
const APOD_SOURCES = [
  "/api/apod",
  "https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1",
];
const CACHE_PREFIX = "APOD-v2-";

export type ApodData = {
  title: string;
  date?: string;
  explanation?: string;
  copyright?: string;
  media_type?: string;
  url?: string;
  hdurl?: string;
  [key: string]: any;
};

// the new feed wraps explanation/credits in HTML, so keep only the text
function stripHtml(html?: string) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

function normalize(raw: any): ApodData | null {
  const entry = Array.isArray(raw) ? raw[0] : raw;
  if (!entry || typeof entry !== "object" || !entry.title) return null;
  return {
    ...entry,
    title: stripHtml(entry.title),
    explanation: stripHtml(entry.explanation)
      .replace(/^Explanation:\s*/i, "")
      .replace(/\s*Tomorrow's picture:.*$/i, ""),
    copyright: stripHtml(entry.copyright || entry.credit),
  };
}

async function fetchApod(): Promise<ApodData> {
  let lastError: unknown = null;
  for (const url of APOD_SOURCES) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      const data = normalize(await res.json());
      if (data) return data;
      throw new Error(`${url} returned no picture`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function App() {
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState<ApodData | null>(null);
  const [failed, setFailed] = useState(false);

  const handleToggleModal = () => {
    setShowModal(!showModal);
  };

  //fetch the picture when the page loads
  useEffect(() => {
    async function fetchAPIData() {
      /* load it only once every day*/
      const today = new Date().toDateString();
      const localKey = `${CACHE_PREFIX}${today}`;
      const item = localStorage.getItem(localKey);
      const cached = item ? normalize(JSON.parse(item)) : null;
      if (cached) {
        setData(cached);
        return;
      }

      try {
        const apiData = await fetchApod();
        // clear older days (and the old api.nasa.gov cache) before saving today's
        Object.keys(localStorage)
          .filter((k) => k.startsWith("NASA-") || k.startsWith(CACHE_PREFIX))
          .forEach((k) => localStorage.removeItem(k));
        localStorage.setItem(localKey, JSON.stringify(apiData));
        setData(apiData);
      } catch (error) {
        console.log("error message:, ", error);
        setFailed(true);
      }
    }

    fetchAPIData();
  }, []);

  return (
    <>
      {data ? (
        <Main data={data} />
      ) : failed ? (
        <div className="loadingState errorState">
          <p>Couldn't load today's picture. Try again later.</p>
        </div>
      ) : (
        <div className="loadingState">
          <i className="fa-solid fa-gear"></i>
        </div>
      )}
      {showModal && (
        <SideBar data={data} handleToggleModal={handleToggleModal} />
      )}
      {data && <Footer data={data} handleToggleModal={handleToggleModal} />}
    </>
  );
}

export default App;
