const PATHS = {
  globe:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z",
  linkedin:
    "M4 9.5h3v10H4zM5.5 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM10.5 9.5h3v1.7c.6-1.2 1.9-1.9 3.3-1.9 2.2 0 3.2 1.5 3.2 4v6.2h-3v-5.6c0-1.3-.4-2.2-1.7-2.2s-1.8 1-1.8 2.4v5.4h-3Z",
  mail: "M3.5 5.5h17v13h-17zM3.5 6.5l8.5 6.5 8.5-6.5",
  external: "M7 17 17 7M8.5 7H17v8.5"
};

const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={PATHS[name]} />
  </svg>
);

export default Icon;
