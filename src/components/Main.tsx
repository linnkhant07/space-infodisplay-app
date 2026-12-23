import type { ApodData } from "../App";

interface MainProps {
  data: ApodData | null;
}

export default function Main({ data }: MainProps) {
  // hdurl is the image file; in the new feed "url" is the article page
  if (data?.media_type === "video" && data.url) {
    return (
      <div className="imgContainer">
        <iframe
          src={data.url}
          title={data.title}
          className="bgImage"
          allowFullScreen
        ></iframe>
      </div>
    );
  }

  return (
    <div className="imgContainer">
      <img
        src={data?.hdurl || data?.url}
        alt={data?.alt || data?.title || "Astronomy Picture of the Day"}
        className="bgImage"
      />
    </div>
  );
}
