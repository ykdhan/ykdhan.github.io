import { CSSProperties } from "react";

interface Props {
  title: string;
  color: string;
}

const ProjectLanguage = ({ title, color }: Props) => (
  <li className="chip" style={{ "--chip": color } as CSSProperties}>
    {title}
  </li>
);

export default ProjectLanguage;
