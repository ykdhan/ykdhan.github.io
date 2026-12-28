import { useEffect, useRef } from "react";

interface Props {
  src: string;
  width: number;
  height: number;
  title: string;
}

const Video = ({ src, width, height, title }: Props) => {
  const ref = useRef<HTMLVideoElement>(null);

  // Loads and plays near the viewport, pauses away from it.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      video.preload = "metadata";
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects when a quick scroll pauses it before it has loaded
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      width={width}
      height={height}
      aria-label={title}
      playsInline
      muted
      loop
      preload="none"
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
};

export default Video;
