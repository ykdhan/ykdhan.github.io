import { useRecoilState } from "recoil";
import { Locale, localeState } from "../states/localeState";
import Icon from "./Icon";

const Header = () => {
  const [locale, setLocale] = useRecoilState(localeState);
  const isKorean = locale === Locale.KO;

  return (
    <header className="header">
      <div className="wrap">
        <h1>
          <span>
            {isKorean
              ? "풀스택 소프트웨어 엔지니어"
              : "Fullstack Software Engineer"}
          </span>
          <strong>{isKorean ? "한영광" : "David Han"}</strong>
        </h1>
        <nav>
          <button
            type="button"
            className="icon-button"
            aria-label={isKorean ? "Switch to English" : "한국어로 보기"}
            onClick={() => setLocale(isKorean ? Locale.EN : Locale.KO)}
          >
            <Icon name="globe" />
          </button>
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
            href="mailto:ykdhan@gmail.com"
            aria-label={isKorean ? "이메일 보내기" : "Send an email"}
          >
            <Icon name="mail" />
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
