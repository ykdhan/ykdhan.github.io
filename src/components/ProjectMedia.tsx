import { useEffect, useRef, useState } from "react";
import Video from "./general/Video";

export interface MediaItem {
  type: string;
  source: string;
  width: number;
  height: number;
}

interface Props {
  title: string;
  media: MediaItem[];
  direction?: string;
}

const ProjectMedia = ({ title, media, direction }: Props) => {
  const ref = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(false);

  // In colour only while it crosses the middle of the screen.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "-40% 0px -40% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const className = [
    "media",
    direction === "vertical" && "is-phone",
    media.length === 3 && "is-three",
    media.length === 4 && "is-four"
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <ul ref={ref} className={className} data-active={active}>
      {media.map(({ type, source, width, height }) => (
        <li key={source}>
          {type === "video" ? (
            <Video src={source} width={width} height={height} title={title} />
          ) : (
            <img
              src={source}
              width={width}
              height={height}
              alt={title}
              loading="lazy"
              style={{ aspectRatio: `${width} / ${height}` }}
            />
          )}
        </li>
      ))}
    </ul>
  );
};

export default ProjectMedia;
