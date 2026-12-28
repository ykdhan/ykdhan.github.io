import { useRecoilState } from "recoil";
import { appState } from "../states/appState";
import Text from "./general/Text";
import Link from "./general/Link";
import { Locale, localeState } from "../states/localeState";

const Header = () => {
  const [app] = useRecoilState(appState);
  const [locale, setLocale] = useRecoilState(localeState);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        padding: app.isMobile ? "32px 20px 48px" : "40px 32px 80px",
        background:
          "linear-gradient(180deg, var(--color-bg-dark), transparent 100%)",
        cursor: "default",
        zIndex: 100
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: app.isMobile ? 20 : 32
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: app.isMobile ? "column" : "row",
            flex: 1,
            gap: app.isMobile ? 2 : 10,
            wordBreak: "keep-all"
          }}
        >
          <Text
            style={{
              fontSize: app.isMobile ? 15 : 24,
              color: "var(--color-font-light)"
            }}
          >
            {locale === Locale.KO
              ? "풀스택 소프트웨어 엔지니어"
              : "Fullstack Software Engineer"}
          </Text>
          <Text
            bold
            style={{
              fontSize: app.isMobile ? 20 : 24,
              color: "var(--color-font-light)"
            }}
          >
            {locale === Locale.KO ? "한영광" : "David Han"}
          </Text>
        </div>
        <button
          onClick={() => {
            setLocale(locale === Locale.KO ? Locale.EN : Locale.KO);
          }}
        >
          <Text
            style={{ fontSize: app.isMobile ? 20 : 24, pointerEvents: "none" }}
          >
            {locale === Locale.KO ? "🌏" : "🌎"}
          </Text>
        </button>
        <Link link={"mailto:ykdhan@gmail.com"} title={"💌"} />
      </div>
    </header>
  );
};

export default Header;
