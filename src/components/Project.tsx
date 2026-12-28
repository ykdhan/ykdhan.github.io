import { LANGUAGE_COLORS } from "../consts";
import Icon from "./Icon";
import ProjectLanguage from "./ProjectLanguage";
import ProjectMedia, { MediaItem } from "./ProjectMedia";

interface Props {
  title: string;
  description: string;
  company: string;
  languages: string[];
  contribution: string[];
  media: MediaItem[];
  link?: string;
  mediaDirection?: string;
}

const Project = ({
  title,
  description,
  company,
  languages,
  contribution,
  media,
  link,
  mediaDirection
}: Props) => (
  <article className="project">
    <div className="project-head">
      <h2>
        {title} <span>{company}</span>
      </h2>
      {link && (
        <a
          className="icon-button"
          href={link}
          target="_blank"
          rel="noreferrer"
          aria-label={title}
        >
          <Icon name="external" />
        </a>
      )}
    </div>
    <ProjectMedia title={title} media={media} direction={mediaDirection} />
    <div className="project-body">
      <div>
        <p className="project-description">{description}</p>
        <ul className="chips">
          {languages.map((language) => (
            <ProjectLanguage
              key={language}
              title={language}
              color={LANGUAGE_COLORS[language]}
            />
          ))}
        </ul>
      </div>
      <ul className="project-contribution">
        {contribution.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  </article>
);

export default Project;
