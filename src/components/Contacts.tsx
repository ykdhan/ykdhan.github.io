import { useRecoilValue } from "recoil";
import { Locale, localeState } from "../states/localeState";
import Icon from "./Icon";

const Contacts = () => {
  const isKorean = useRecoilValue(localeState) === Locale.KO;

  return (
    <nav className="contacts">
      <a
        className="icon-button"
        href="mailto:ykdhan@gmail.com"
        aria-label={isKorean ? "이메일 보내기" : "Send an email"}
      >
        <Icon name="mail" />
      </a>
      <a
        className="icon-button"
        href="https://www.linkedin.com/in/ykdhan/"
        target="_blank"
        rel="noreferrer"
        aria-label={isKorean ? "LinkedIn 프로필" : "LinkedIn profile"}
      >
        <Icon name="linkedin" />
      </a>
      <a
        className="icon-button"
        href="https://github.com/ykdhan"
        target="_blank"
        rel="noreferrer"
        aria-label={isKorean ? "GitHub 프로필" : "GitHub profile"}
      >
        <Icon name="github" />
      </a>
    </nav>
  );
};

export default Contacts;
