import "./assets/scss/common.scss";
import { useEffect } from "react";
import { useRecoilValue } from "recoil";
import DATA from "../DATA.json";
import Contacts from "./components/Contacts";
import Header from "./components/Header";
import Project from "./components/Project";
import { localeState } from "./states/localeState";

function App() {
  const locale = useRecoilValue(localeState);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <>
      <Header />
      <main className="wrap">
        <section className="intro">
          {DATA.introduction[locale].map((item, i) => (
            <p key={i}>{item}</p>
          ))}
          <Contacts />
        </section>
        <section className="projects">
          {DATA.projects.map((project, index) => (
            <Project
              key={index}
              company={project.company[locale]}
              title={project.title[locale]}
              description={project.description[locale]}
              languages={project.languages}
              contribution={project.contribution[locale]}
              link={project.link}
              media={project.media}
              mediaDirection={project.mediaDirection}
            />
          ))}
        </section>
      </main>
    </>
  );
}

export default App;
